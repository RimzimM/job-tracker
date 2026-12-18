import type { JobApplication, Status } from "./types";
import { STATUSES } from "./types";

export type SortKey = "newest" | "oldest" | "company" | "status";

export interface FilterState {
  query: string;
  status: Status | "All";
  sort: SortKey;
}

export const defaultFilters: FilterState = {
  query: "",
  status: "All",
  sort: "newest",
};

/** Applied date first, then creation time, so wishlist items still sort sensibly. */
function dateKey(a: JobApplication) {
  return a.appliedOn || a.createdAt.slice(0, 10);
}

export function filterApplications(
  items: JobApplication[],
  { query, status, sort }: FilterState,
): JobApplication[] {
  const q = query.trim().toLowerCase();
  const result = items.filter((a) => {
    if (status !== "All" && a.status !== status) return false;
    if (!q) return true;
    return [a.company, a.role, a.location, a.notes].some((field) =>
      field.toLowerCase().includes(q),
    );
  });

  const byStatus = (a: JobApplication) => STATUSES.indexOf(a.status);
  return result.sort((a, b) => {
    switch (sort) {
      case "oldest":
        return dateKey(a).localeCompare(dateKey(b));
      case "company":
        return a.company.localeCompare(b.company);
      case "status":
        return byStatus(a) - byStatus(b) || a.company.localeCompare(b.company);
      case "newest":
      default:
        return dateKey(b).localeCompare(dateKey(a));
    }
  });
}
