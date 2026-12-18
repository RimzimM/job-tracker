import { applicationInputSchema, toFieldErrors } from "../schema";

const valid = {
  company: "Northwind",
  role: "Frontend Developer",
  location: "",
  status: "Applied",
  appliedOn: "2026-12-01",
  jobUrl: "",
  salary: "",
  notes: "",
};

describe("applicationInputSchema", () => {
  it("accepts a valid application and trims text", () => {
    const result = applicationInputSchema.parse({ ...valid, company: "  Northwind " });
    expect(result.company).toBe("Northwind");
  });

  it("requires company and role", () => {
    const result = applicationInputSchema.safeParse({ ...valid, company: "", role: " " });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(toFieldErrors(result.error)).toMatchObject({
        company: "Company is required",
        role: "Role is required",
      });
    }
  });

  it("requires an applied date unless the job is on the wishlist", () => {
    expect(applicationInputSchema.safeParse({ ...valid, appliedOn: "" }).success).toBe(false);
    expect(
      applicationInputSchema.safeParse({ ...valid, status: "Wishlist", appliedOn: "" }).success,
    ).toBe(true);
  });

  it("rejects a job URL that is not a URL", () => {
    const result = applicationInputSchema.safeParse({ ...valid, jobUrl: "not a url" });
    expect(result.success).toBe(false);
  });
});
