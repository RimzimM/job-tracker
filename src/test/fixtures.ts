import type { JobApplication } from "@/lib/types";

let n = 0;

export function makeApplication(
  overrides: Partial<JobApplication> = {},
): JobApplication {
  n += 1;
  return {
    id: `id-${n}`,
    company: `Company ${n}`,
    role: "Frontend Developer",
    location: "Vancouver, BC",
    status: "Applied",
    appliedOn: "2026-12-01",
    jobUrl: "",
    salary: "",
    notes: "",
    createdAt: "2026-12-01T10:00:00.000Z",
    updatedAt: "2026-12-01T10:00:00.000Z",
    ...overrides,
  };
}
