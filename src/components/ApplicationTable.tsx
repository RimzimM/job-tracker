import { STATUSES, type JobApplication, type Status } from "@/lib/types";
import { statusStyles } from "./StatusBadge";

interface Props {
  items: JobApplication[];
  onEdit: (item: JobApplication, trigger: HTMLElement) => void;
  onDelete: (item: JobApplication) => void;
  onStatusChange: (item: JobApplication, status: Status) => void;
  emptyMessage: string;
}

function formatDate(iso: string) {
  if (!iso) return "—";
  return new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-CA", {
    year: "numeric",
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  });
}

export function ApplicationTable({
  items,
  onEdit,
  onDelete,
  onStatusChange,
  emptyMessage,
}: Props) {
  if (items.length === 0) {
    return (
      <p className="rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-600">
        {emptyMessage}
      </p>
    );
  }

  return (
    <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm">
      {/* Stacks into cards below the md breakpoint, a regular table above it. */}
      <table className="block w-full text-sm md:table md:min-w-full md:divide-y md:divide-slate-200">
        <caption className="sr-only">Job applications</caption>
        <thead className="hidden bg-slate-50 text-left text-xs font-semibold uppercase tracking-wide text-slate-600 md:table-header-group">
          <tr>
            <th scope="col" className="px-4 py-3">
              Company and role
            </th>
            <th scope="col" className="hidden px-4 py-3 md:table-cell">
              Location
            </th>
            <th scope="col" className="px-4 py-3">
              Applied
            </th>
            <th scope="col" className="px-4 py-3">
              Status
            </th>
            <th scope="col" className="px-4 py-3 text-right">
              <span className="sr-only">Actions</span>
            </th>
          </tr>
        </thead>
        <tbody className="block divide-y divide-slate-100 md:table-row-group">
          {items.map((a) => {
            const name = `${a.company}, ${a.role}`;
            return (
              <tr
                key={a.id}
                className="grid grid-cols-2 items-center gap-x-3 gap-y-2 p-4 align-top hover:bg-slate-50/60 md:table-row md:p-0"
              >
                <th scope="row" className="col-span-2 text-left font-normal md:px-4 md:py-3">
                  <div className="font-medium text-slate-900">
                    {a.jobUrl ? (
                      <a
                        href={a.jobUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="hover:underline focus-visible:underline"
                      >
                        {a.company}
                        <span className="sr-only"> (opens job posting)</span>
                      </a>
                    ) : (
                      a.company
                    )}
                  </div>
                  <div className="text-slate-600">{a.role}</div>
                  {a.notes && (
                    <div className="mt-1 max-w-md text-xs text-slate-500">
                      {a.notes}
                    </div>
                  )}
                </th>
                <td className="hidden px-4 py-3 text-slate-600 md:table-cell">
                  {a.location || "—"}
                  {a.salary && (
                    <div className="text-xs text-slate-500">{a.salary}</div>
                  )}
                </td>
                <td className="whitespace-nowrap text-slate-600 md:px-4 md:py-3">
                  <span className="text-slate-500 md:hidden">Applied </span>
                  {formatDate(a.appliedOn)}
                </td>
                <td className="justify-self-end md:px-4 md:py-3">
                  <label htmlFor={`status-${a.id}`} className="sr-only">
                    Status for {name}
                  </label>
                  <select
                    id={`status-${a.id}`}
                    value={a.status}
                    onChange={(e) =>
                      onStatusChange(a, e.target.value as Status)
                    }
                    className={`rounded-full border-0 py-1 pl-2.5 pr-7 text-xs font-medium ring-1 ring-inset focus:ring-2 focus:ring-indigo-500 ${statusStyles[a.status]}`}
                  >
                    {STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </td>
                <td className="col-span-2 -ml-2 whitespace-nowrap md:ml-0 md:px-4 md:py-3 md:text-right">
                  <button
                    type="button"
                    onClick={(e) => onEdit(a, e.currentTarget)}
                    className="rounded-md px-2 py-1 font-medium text-indigo-700 hover:bg-indigo-50 focus-visible:outline-2 focus-visible:outline-indigo-600"
                  >
                    Edit<span className="sr-only"> {name}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onDelete(a)}
                    className="ml-1 rounded-md px-2 py-1 font-medium text-rose-700 hover:bg-rose-50 focus-visible:outline-2 focus-visible:outline-rose-600"
                  >
                    Delete<span className="sr-only"> {name}</span>
                  </button>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
