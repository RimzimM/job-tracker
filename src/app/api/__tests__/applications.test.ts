/**
 * @jest-environment node
 */
import { mkdtemp, rm } from "fs/promises";
import os from "os";
import path from "path";

const body = {
  company: "Northwind",
  role: "Frontend Developer",
  location: "",
  status: "Applied",
  appliedOn: "2026-12-01",
  jobUrl: "",
  salary: "",
  notes: "",
};

const req = (method: string, data?: unknown) =>
  new Request("http://localhost/api/applications", {
    method,
    body: data === undefined ? undefined : JSON.stringify(data),
    headers: { "Content-Type": "application/json" },
  });

const ctx = (id: string) => ({ params: Promise.resolve({ id }) });

describe("/api/applications", () => {
  let dir: string;
  let collection: typeof import("../applications/route");
  let item: typeof import("../applications/[id]/route");

  beforeEach(async () => {
    dir = await mkdtemp(path.join(os.tmpdir(), "jobs-api-"));
    process.env.DATA_FILE = path.join(dir, "applications.json");
    delete process.env.JOBS_TABLE;
    jest.resetModules(); // fresh repository singleton per test
    collection = await import("../applications/route");
    item = await import("../applications/[id]/route");
  });

  afterEach(async () => {
    delete process.env.DATA_FILE;
    await rm(dir, { recursive: true, force: true });
  });

  it("creates an application and lists it first", async () => {
    const created = await collection.POST(req("POST", body));
    expect(created.status).toBe(201);
    const { id } = await created.json();

    const list = await (await collection.GET()).json();
    expect(list[0]).toMatchObject({ id, company: "Northwind" });
  });

  it("rejects invalid input with field errors", async () => {
    const res = await collection.POST(req("POST", { ...body, company: "" }));
    expect(res.status).toBe(400);
    expect((await res.json()).fields.company).toBe("Company is required");
  });

  it("rejects a body that is not JSON", async () => {
    const res = await collection.POST(
      new Request("http://localhost/api/applications", { method: "POST", body: "{oops" }),
    );
    expect(res.status).toBe(400);
  });

  it("updates status with PATCH", async () => {
    const { id } = await (await collection.POST(req("POST", body))).json();
    const res = await item.PATCH(req("PATCH", { status: "Offer" }), ctx(id));
    expect(res.status).toBe(200);
    expect((await res.json()).status).toBe("Offer");
  });

  it("refuses a PATCH that breaks a cross-field rule", async () => {
    const { id } = await (
      await collection.POST(req("POST", { ...body, status: "Wishlist", appliedOn: "" }))
    ).json();
    const res = await item.PATCH(req("PATCH", { status: "Applied" }), ctx(id));
    expect(res.status).toBe(400);
    expect((await res.json()).fields.appliedOn).toBeDefined();
  });

  it("returns 404 for unknown ids", async () => {
    expect((await item.PATCH(req("PATCH", { status: "Offer" }), ctx("nope"))).status).toBe(404);
    expect((await item.DELETE(req("DELETE"), ctx("nope"))).status).toBe(404);
  });

  it("is switched off in browser-storage demo mode without a database", async () => {
    process.env.NEXT_PUBLIC_STORAGE = "browser";
    try {
      expect((await collection.GET()).status).toBe(503);
      expect((await collection.POST(req("POST", body))).status).toBe(503);
    } finally {
      delete process.env.NEXT_PUBLIC_STORAGE;
    }
  });

  it("deletes with 204", async () => {
    const { id } = await (await collection.POST(req("POST", body))).json();
    expect((await item.DELETE(req("DELETE"), ctx(id))).status).toBe(204);
  });
});
