import { z } from "zod";
import { STATUSES } from "./types";

const isoDate = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "Use the format YYYY-MM-DD")
  .or(z.literal(""));

const optionalUrl = z
  .string()
  .trim()
  .url("Enter a full URL, starting with https://")
  .or(z.literal(""));

export const applicationInputSchema = z
  .object({
    company: z.string().trim().min(1, "Company is required").max(100),
    role: z.string().trim().min(1, "Role is required").max(100),
    location: z.string().trim().max(100).default(""),
    status: z.enum(STATUSES),
    appliedOn: isoDate.default(""),
    jobUrl: optionalUrl.default(""),
    salary: z.string().trim().max(50).default(""),
    notes: z.string().trim().max(2000).default(""),
  })
  .refine((v) => v.status === "Wishlist" || v.appliedOn !== "", {
    message: "Add the date you applied",
    path: ["appliedOn"],
  });

/** For PATCH requests: any subset of fields, validated the same way. */
export const applicationPatchSchema = z.object({
  company: z.string().trim().min(1).max(100).optional(),
  role: z.string().trim().min(1).max(100).optional(),
  location: z.string().trim().max(100).optional(),
  status: z.enum(STATUSES).optional(),
  appliedOn: isoDate.optional(),
  jobUrl: optionalUrl.optional(),
  salary: z.string().trim().max(50).optional(),
  notes: z.string().trim().max(2000).optional(),
});

export type FieldErrors = Partial<Record<string, string>>;

/** Flattens zod issues into one message per field, for the form. */
export function toFieldErrors(error: z.ZodError): FieldErrors {
  const out: FieldErrors = {};
  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? "form");
    if (!out[key]) out[key] = issue.message;
  }
  return out;
}
