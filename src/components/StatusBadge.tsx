import type { Status } from "@/lib/types";

export const statusStyles: Record<Status, string> = {
  Wishlist: "bg-slate-100 text-slate-800 ring-slate-300",
  Applied: "bg-blue-50 text-blue-800 ring-blue-200",
  Interviewing: "bg-amber-50 text-amber-900 ring-amber-200",
  Offer: "bg-emerald-50 text-emerald-800 ring-emerald-200",
  Rejected: "bg-rose-50 text-rose-800 ring-rose-200",
};

export function StatusBadge({ status }: { status: Status }) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${statusStyles[status]}`}
    >
      {status}
    </span>
  );
}
