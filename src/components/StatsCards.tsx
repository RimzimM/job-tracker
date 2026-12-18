import { formatPercent, type Stats } from "@/lib/stats";

interface Card {
  label: string;
  value: string;
  hint: string;
}

export function StatsCards({ stats }: { stats: Stats }) {
  const cards: Card[] = [
    {
      label: "Applications sent",
      value: String(stats.sent),
      hint: `${stats.byStatus.Wishlist} more on your wishlist`,
    },
    {
      label: "Response rate",
      value: formatPercent(stats.responseRate),
      hint: "Interviews, offers and rejections",
    },
    {
      label: "Interview rate",
      value: formatPercent(stats.interviewRate),
      hint: `${stats.byStatus.Interviewing} interviewing now`,
    },
    {
      label: "Offers",
      value: String(stats.byStatus.Offer),
      hint: `${stats.byStatus.Rejected} rejected`,
    },
  ];

  return (
    <dl className="grid grid-cols-2 gap-3">
      {cards.map((c) => (
        <div
          key={c.label}
          className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm"
        >
          <dt className="text-sm font-medium text-slate-600">{c.label}</dt>
          <dd className="mt-1 text-3xl font-semibold tracking-tight text-slate-900">
            {c.value}
          </dd>
          <dd className="mt-1 text-xs text-slate-500">{c.hint}</dd>
        </div>
      ))}
    </dl>
  );
}
