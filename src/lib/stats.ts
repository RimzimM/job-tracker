import type { JobApplication, Status } from "./types";
import { STATUSES } from "./types";

export interface Stats {
  total: number;
  byStatus: Record<Status, number>;
  /** Applications sent (everything except Wishlist). */
  sent: number;
  /** Share of sent applications that got any reply (interview, offer or rejection). */
  responseRate: number;
  /** Share of sent applications that reached an interview or offer. */
  interviewRate: number;
}

export function computeStats(items: JobApplication[]): Stats {
  const byStatus = Object.fromEntries(STATUSES.map((s) => [s, 0])) as Record<
    Status,
    number
  >;
  for (const a of items) byStatus[a.status] += 1;

  const sent = items.length - byStatus.Wishlist;
  const responded = byStatus.Interviewing + byStatus.Offer + byStatus.Rejected;
  const interviewed = byStatus.Interviewing + byStatus.Offer;

  return {
    total: items.length,
    byStatus,
    sent,
    responseRate: sent ? responded / sent : 0,
    interviewRate: sent ? interviewed / sent : 0,
  };
}

export interface WeekBucket {
  /** Monday of the week, YYYY-MM-DD. */
  weekStart: string;
  count: number;
}

function mondayOf(date: Date): Date {
  const d = new Date(
    Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()),
  );
  const day = d.getUTCDay(); // 0 = Sunday
  d.setUTCDate(d.getUTCDate() - ((day + 6) % 7));
  return d;
}

/** Applications sent per week for the last `weeks` weeks, oldest first. */
export function weeklyCounts(
  items: JobApplication[],
  weeks = 8,
  today = new Date(),
): WeekBucket[] {
  const thisMonday = mondayOf(today);
  const buckets: WeekBucket[] = [];
  for (let i = weeks - 1; i >= 0; i--) {
    const start = new Date(thisMonday);
    start.setUTCDate(start.getUTCDate() - i * 7);
    buckets.push({ weekStart: start.toISOString().slice(0, 10), count: 0 });
  }
  for (const a of items) {
    if (!a.appliedOn) continue;
    const week = mondayOf(new Date(`${a.appliedOn}T00:00:00Z`))
      .toISOString()
      .slice(0, 10);
    const bucket = buckets.find((b) => b.weekStart === week);
    if (bucket) bucket.count += 1;
  }
  return buckets;
}

export function formatPercent(value: number): string {
  return `${Math.round(value * 100)}%`;
}
