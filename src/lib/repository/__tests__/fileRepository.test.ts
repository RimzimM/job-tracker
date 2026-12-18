/**
 * @jest-environment node
 */
import { mkdtemp, rm } from "fs/promises";
import os from "os";
import path from "path";
import { FileRepository } from "../fileRepository";

const input = {
  company: "Northwind",
  role: "Frontend Developer",
  location: "Vancouver, BC",
  status: "Applied" as const,
  appliedOn: "2026-12-01",
  jobUrl: "",
  salary: "",
  notes: "",
};

describe("FileRepository", () => {
  let dir: string;
  let repo: FileRepository;

  beforeEach(async () => {
    dir = await mkdtemp(path.join(os.tmpdir(), "jobs-"));
    repo = new FileRepository(path.join(dir, "applications.json"));
  });

  afterEach(async () => {
    await rm(dir, { recursive: true, force: true });
  });

  it("seeds sample data on first read", async () => {
    const items = await repo.list();
    expect(items.length).toBeGreaterThan(0);
  });

  it("creates, updates and removes an application", async () => {
    const created = await repo.create(input);
    expect(created.id).toBeTruthy();
    expect(await repo.get(created.id)).toEqual(created);

    const updated = await repo.update(created.id, { status: "Interviewing" });
    expect(updated?.status).toBe("Interviewing");
    expect(updated?.company).toBe("Northwind");

    expect(await repo.remove(created.id)).toBe(true);
    expect(await repo.get(created.id)).toBeNull();
  });

  it("returns null or false for unknown ids", async () => {
    expect(await repo.update("missing", { status: "Offer" })).toBeNull();
    expect(await repo.remove("missing")).toBe(false);
  });
});
