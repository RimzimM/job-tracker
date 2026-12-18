import { browserClient, STORAGE_KEY } from "../browserClient";
import { ApiError } from "../errors";

const input = {
  company: "Northwind",
  role: "Frontend Developer",
  location: "",
  status: "Applied" as const,
  appliedOn: "2026-12-01",
  jobUrl: "",
  salary: "",
  notes: "",
};

describe("browserClient (demo storage)", () => {
  beforeEach(() => window.localStorage.clear());

  it("seeds sample data on first visit and saves it", async () => {
    const items = await browserClient.list();
    expect(items.length).toBeGreaterThan(0);
    expect(JSON.parse(window.localStorage.getItem(STORAGE_KEY)!)).toHaveLength(items.length);
  });

  it("creates, updates and removes, persisting to localStorage", async () => {
    const created = await browserClient.create(input);
    expect((await browserClient.list())[0].id).toBe(created.id);

    const updated = await browserClient.update(created.id, { status: "Offer" });
    expect(updated.status).toBe("Offer");

    await browserClient.remove(created.id);
    expect((await browserClient.list()).some((a) => a.id === created.id)).toBe(false);
  });

  it("applies the same validation as the API", async () => {
    await expect(browserClient.create({ ...input, company: "" })).rejects.toMatchObject({
      status: 400,
      fields: { company: "Company is required" },
    });

    const wish = await browserClient.create({ ...input, status: "Wishlist", appliedOn: "" });
    await expect(browserClient.update(wish.id, { status: "Applied" })).rejects.toBeInstanceOf(ApiError);
  });

  it("returns 404 errors for unknown ids", async () => {
    await expect(browserClient.update("nope", { status: "Offer" })).rejects.toMatchObject({ status: 404 });
    await expect(browserClient.remove("nope")).rejects.toMatchObject({ status: 404 });
  });

  it("recovers from corrupt storage", async () => {
    window.localStorage.setItem(STORAGE_KEY, "{not json");
    expect((await browserClient.list()).length).toBeGreaterThan(0);
  });

  it("resets back to sample data", async () => {
    const created = await browserClient.create(input);
    await browserClient.reset!();
    expect((await browserClient.list()).some((a) => a.id === created.id)).toBe(false);
  });
});
