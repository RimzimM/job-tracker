import { randomUUID } from "crypto";
import type { JobApplication } from "../types";

/** Demo data so a fresh local install has something to show. */
export function sampleApplications(today = new Date()): JobApplication[] {
  const daysAgo = (n: number) => {
    const d = new Date(today);
    d.setDate(d.getDate() - n);
    return d.toISOString().slice(0, 10);
  };
  const now = today.toISOString();
  const rows: Array<
    Omit<JobApplication, "id" | "createdAt" | "updatedAt" | "jobUrl">
  > = [
    {
      company: "Northwind Labs",
      role: "Frontend Developer",
      location: "Vancouver, BC (Hybrid)",
      status: "Interviewing",
      appliedOn: daysAgo(12),
      salary: "$95k–$110k",
      notes: "Technical screen done. Panel interview next week.",
    },
    {
      company: "Maple Commerce",
      role: "Senior React Developer",
      location: "Remote (Canada)",
      status: "Applied",
      appliedOn: daysAgo(5),
      salary: "",
      notes: "Referred by a former colleague.",
    },
    {
      company: "Harbour Health Tech",
      role: "UI Engineer",
      location: "Burnaby, BC",
      status: "Rejected",
      appliedOn: daysAgo(30),
      salary: "",
      notes: "Asked for more Next.js experience.",
    },
    {
      company: "Pacific Fintech",
      role: "Frontend Engineer (TypeScript)",
      location: "Vancouver, BC",
      status: "Offer",
      appliedOn: daysAgo(40),
      salary: "$105k",
      notes: "Offer received. Decision due Friday.",
    },
    {
      company: "Cedar Analytics",
      role: "React Developer",
      location: "Remote",
      status: "Applied",
      appliedOn: daysAgo(19),
      salary: "",
      notes: "",
    },
    {
      company: "Lumen Studios",
      role: "Frontend Developer",
      location: "Vancouver, BC",
      status: "Wishlist",
      appliedOn: "",
      salary: "",
      notes: "Posting closes end of month.",
    },
  ];
  return rows.map((r) => ({
    ...r,
    id: randomUUID(),
    jobUrl: "",
    createdAt: now,
    updatedAt: now,
  }));
}
