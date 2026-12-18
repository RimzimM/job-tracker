import { defaultFilters, filterApplications } from "../filters";
import { makeApplication } from "@/test/fixtures";

const items = [
  makeApplication({ company: "Beta", role: "React Developer", status: "Applied", appliedOn: "2026-12-10" }),
  makeApplication({ company: "Alpha", role: "UI Engineer", status: "Offer", appliedOn: "2026-11-01" }),
  makeApplication({ company: "Gamma", role: "Frontend Developer", status: "Wishlist", appliedOn: "", notes: "Remote friendly" }),
];

describe("filterApplications", () => {
  it("filters by status", () => {
    const result = filterApplications(items, { ...defaultFilters, status: "Offer" });
    expect(result.map((a) => a.company)).toEqual(["Alpha"]);
  });

  it("searches company, role, location and notes, ignoring case", () => {
    expect(
      filterApplications(items, { ...defaultFilters, query: "react" }).map((a) => a.company),
    ).toEqual(["Beta"]);
    expect(
      filterApplications(items, { ...defaultFilters, query: "REMOTE" }).map((a) => a.company),
    ).toEqual(["Gamma"]);
  });

  it("sorts by company name", () => {
    const result = filterApplications(items, { ...defaultFilters, sort: "company" });
    expect(result.map((a) => a.company)).toEqual(["Alpha", "Beta", "Gamma"]);
  });

  it("sorts by pipeline stage", () => {
    const result = filterApplications(items, { ...defaultFilters, sort: "status" });
    expect(result.map((a) => a.status)).toEqual(["Wishlist", "Applied", "Offer"]);
  });

  it("sorts newest first by applied date", () => {
    const result = filterApplications(
      items.filter((a) => a.appliedOn),
      defaultFilters,
    );
    expect(result.map((a) => a.company)).toEqual(["Beta", "Alpha"]);
  });

  it("does not mutate the input array", () => {
    const copy = [...items];
    filterApplications(items, { ...defaultFilters, sort: "company" });
    expect(items).toEqual(copy);
  });
});
