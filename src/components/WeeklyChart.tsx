import type { WeekBucket } from "@/lib/stats";

const WIDTH = 480;
const HEIGHT = 160;
const PAD_BOTTOM = 24;
const PAD_TOP = 18;

function shortDate(iso: string) {
  return new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-CA", {
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  });
}

/**
 * Dependency-free SVG bar chart. Screen readers get a data table
 * instead of the drawing.
 */
export function WeeklyChart({ data }: { data: WeekBucket[] }) {
  const max = Math.max(1, ...data.map((d) => d.count));
  const slot = WIDTH / data.length;
  const barWidth = slot * 0.6;
  const plotHeight = HEIGHT - PAD_BOTTOM - PAD_TOP;
  const total = data.reduce((sum, d) => sum + d.count, 0);

  return (
    <figure className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
      <figcaption className="flex items-baseline justify-between">
        <span className="text-sm font-medium text-slate-700">
          Applications per week
        </span>
        <span className="text-xs text-slate-500">
          {total} in the last {data.length} weeks
        </span>
      </figcaption>

      <svg
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        className="mt-3 h-40 w-full"
        aria-hidden="true"
        focusable="false"
      >
        <line
          x1={0}
          x2={WIDTH}
          y1={HEIGHT - PAD_BOTTOM}
          y2={HEIGHT - PAD_BOTTOM}
          className="stroke-slate-200"
        />
        {data.map((d, i) => {
          const h = (d.count / max) * plotHeight;
          const x = i * slot + (slot - barWidth) / 2;
          const y = HEIGHT - PAD_BOTTOM - h;
          return (
            <g key={d.weekStart}>
              <rect
                x={x}
                y={y}
                width={barWidth}
                height={h}
                rx={3}
                className="fill-indigo-500"
              />
              {d.count > 0 && (
                <text
                  x={x + barWidth / 2}
                  y={y - 4}
                  textAnchor="middle"
                  className="fill-slate-700 text-[11px]"
                >
                  {d.count}
                </text>
              )}
              <text
                x={x + barWidth / 2}
                y={HEIGHT - 6}
                textAnchor="middle"
                className="fill-slate-500 text-[11px]"
              >
                {shortDate(d.weekStart)}
              </text>
            </g>
          );
        })}
      </svg>

      <table className="sr-only">
        <caption>Applications sent per week, by week starting</caption>
        <thead>
          <tr>
            <th scope="col">Week starting</th>
            <th scope="col">Applications</th>
          </tr>
        </thead>
        <tbody>
          {data.map((d) => (
            <tr key={d.weekStart}>
              <td>{shortDate(d.weekStart)}</td>
              <td>{d.count}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </figure>
  );
}
