export const STATUSES = [
  "Wishlist",
  "Applied",
  "Interviewing",
  "Offer",
  "Rejected",
] as const;

export type Status = (typeof STATUSES)[number];

export interface JobApplication {
  id: string;
  company: string;
  role: string;
  location: string;
  status: Status;
  /** ISO date (YYYY-MM-DD). Empty for wishlist items not yet applied to. */
  appliedOn: string;
  jobUrl: string;
  salary: string;
  notes: string;
  createdAt: string;
  updatedAt: string;
}

export type ApplicationInput = Omit<
  JobApplication,
  "id" | "createdAt" | "updatedAt"
>;
