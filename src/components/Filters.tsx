import type { FilterState, SortKey } from "@/lib/filters";
import { STATUSES, type Status } from "@/lib/types";

interface Props {
  value: FilterState;
  counts: Record<Status, number>;
  total: number;
  onChange: (next: FilterState) => void;
}

const sortLabels: Record<SortKey, string> = {
  newest: "Newest first",
  oldest: "Oldest first",
  company: "Company A–Z",
  status: "Status",
};

export function Filters({ value, counts, total, onChange }: Props) {
  const tabs: Array<{ key: Status | "All"; label: string; count: number }> = [
    { key: "All", label: "All", count: total },
    ...STATUSES.map((s) => ({ key: s, label: s, count: counts[s] })),
  ];

  return (
    <div className="flex flex-col gap-3">
      <div
        role="group"
        aria-label="Filter by status"
        className="flex flex-wrap gap-2"
      >
        {tabs.map((t) => {
          const active = value.status === t.key;
          return (
            <button
              key={t.key}
              type="button"
              aria-pressed={active}
              onClick={() => onChange({ ...value, status: t.key })}
              className={`rounded-full px-3 py-1.5 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 ${
                active
                  ? "bg-slate-900 text-white"
                  : "bg-white text-slate-700 ring-1 ring-slate-200 hover:bg-slate-50"
              }`}
            >
              {t.label}
              <span
                className={`ml-1.5 tabular-nums ${active ? "text-slate-300" : "text-slate-500"}`}
              >
                {t.count}
              </span>
            </button>
          );
        })}
      </div>

      <div className="flex flex-col gap-2 sm:flex-row">
        <div className="flex-1">
          <label htmlFor="search" className="sr-only">
            Search applications
          </label>
          <input
            id="search"
            type="search"
            placeholder="Search company, role, location or notes"
            value={value.query}
            onChange={(e) => onChange({ ...value, query: e.target.value })}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200"
          />
        </div>
        <div className="flex items-center gap-2">
          <label htmlFor="sort" className="text-sm text-slate-600">
            Sort
          </label>
          <select
            id="sort"
            value={value.sort}
            onChange={(e) =>
              onChange({ ...value, sort: e.target.value as SortKey })
            }
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200"
          >
            {(Object.keys(sortLabels) as SortKey[]).map((k) => (
              <option key={k} value={k}>
                {sortLabels[k]}
              </option>
            ))}
          </select>
        </div>
      </div>
    </div>
  );
}
