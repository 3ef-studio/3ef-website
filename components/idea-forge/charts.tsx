// components/idea-forge/charts.tsx
//
// Server-rendered charts for /portfolio/idea-forge. No chart library: every mark
// is computed from the snapshot. Hover uses native <title> tooltips; the
// calibration chart has a table view.

import { AGENT_COLORS } from "@/components/idea-forge/Eagles";
import { formatDay, type IdeaForgeSnapshot } from "@/lib/ideaForge";

const RUN_DOT = "#93a1b5";
const GRID = "#1c2a40";
const SURFACE = "#020817"; // --background
const pct = (x: number) => `${Math.round(x * 100)}%`;

export function Meter({ value, max, className = "h-2" }: { value: number; max: number; className?: string }) {
  const width = max > 0 ? Math.min(value / max, 1) * 100 : 0;
  return (
    <div aria-hidden="true" className={`w-full overflow-hidden rounded-r bg-[#12203a] ${className}`}>
      <div className="h-full rounded-r" style={{ width: `${width}%`, background: AGENT_COLORS.scout }} />
    </div>
  );
}

/* ---------- Calibration: per-run agreement (dots) and running total (line) ---------- */

type Points = IdeaForgeSnapshot["calibration"];

function CalibrationSvg({ points, width: W, className }: { points: Points; width: number; className: string }) {
  const H = 270;
  const m = { top: 18, right: 78, bottom: 34, left: 48 };
  const iw = W - m.left - m.right;
  const ih = H - m.top - m.bottom;
  const last = points.length - 1;
  const values = points.flatMap((p) => [p.run_rate, p.running]).filter((v): v is number => v != null);
  // Zoom to 50-100% unless a run falls below that.
  const yMin = Math.min(0.5, Math.floor(Math.min(...values, 1) * 4) / 4);
  const x = (i: number) => m.left + (last > 0 ? (i / last) * iw : iw / 2);
  const y = (v: number) => m.top + (1 - (v - yMin) / (1 - yMin)) * ih;

  let line = "";
  points.forEach((p, i) => {
    if (p.running == null) return;
    line += `${line && points[i - 1]?.running != null ? "L" : "M"}${x(i).toFixed(1)},${y(p.running).toFixed(1)}`;
  });

  // Date labels: always the newest, then back in time wherever one fits.
  const labels: number[] = [];
  for (let i = last; i >= 0; i--) {
    const prev = labels[labels.length - 1];
    if (prev === undefined || (x(prev) - x(i) >= 64 && points[i].date !== points[prev].date)) labels.push(i);
  }

  const end = points[last];
  const slot = iw / Math.max(points.length, 1);
  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      className={className}
      role="img"
      aria-label={`Scout agreement per run and running total${end.running != null ? `, now ${pct(end.running)}` : ""}`}
    >
      {[0, 0.25, 0.5, 0.75, 1].filter((t) => t >= yMin).map((t) => (
        <g key={t}>
          <line x1={m.left} x2={W - m.right} y1={y(t)} y2={y(t)} stroke={GRID} />
          <text x={m.left - 10} y={y(t)} dy="0.35em" textAnchor="end" fontSize={14} className="fill-muted-foreground">
            {pct(t)}
          </text>
        </g>
      ))}
      {labels.map((i) => (
        <text key={i} x={x(i)} y={H - 8} textAnchor="middle" fontSize={14} className="fill-muted-foreground">
          {formatDay(points[i].date)}
        </text>
      ))}
      <path d={line} fill="none" stroke={AGENT_COLORS.scout} strokeWidth={3} strokeLinejoin="round" />
      {points.map(
        (p, i) =>
          p.run_rate != null && (
            <circle key={p.run} cx={x(i)} cy={y(p.run_rate)} r={5} fill={RUN_DOT} stroke={SURFACE} strokeWidth={2} />
          ),
      )}
      {end.running != null && (
        <>
          <circle cx={x(last)} cy={y(end.running)} r={6} fill={AGENT_COLORS.scout} stroke={SURFACE} strokeWidth={2} />
          <text x={x(last) + 13} y={y(end.running)} dy="0.35em" fontSize={14} className="fill-foreground font-semibold">
            Running
          </text>
        </>
      )}
      {end.run_rate != null && (end.running == null || Math.abs(y(end.run_rate) - y(end.running)) > 18) && (
        <text x={x(last) + 13} y={y(end.run_rate)} dy="0.35em" fontSize={14} className="fill-muted-foreground">
          Last run
        </text>
      )}
      {/* hover targets: the whole column for each run */}
      {points.map((p, i) => (
        <rect key={p.run} x={x(i) - slot / 2} y={m.top} width={slot} height={ih} fill="transparent">
          <title>
            {`${p.run} (${p.date})\nThis run: ${p.run_rate == null ? "no ratings recorded" : pct(p.run_rate)}\nRunning: ${p.running == null ? "n/a" : pct(p.running)}`}
          </title>
        </rect>
      ))}
    </svg>
  );
}

export function CalibrationChart({ points }: { points: Points }) {
  if (points.every((p) => p.run_rate == null && p.running == null))
    return <p className="text-muted-foreground">No rated runs yet.</p>;
  return (
    <figure>
      <CalibrationSvg points={points} width={620} className="hidden h-auto w-full sm:block" />
      {/* Narrower drawing on phones, so labels stay readable */}
      <CalibrationSvg points={points} width={360} className="block h-auto w-full sm:hidden" />
      <figcaption className="mt-2 text-sm text-muted-foreground">
        Scout agreement. Dots are single runs; the line is the running total.
      </figcaption>
      <details className="mt-2 text-sm text-muted-foreground">
        <summary className="cursor-pointer select-none hover:text-foreground">Show as table</summary>
        <table className="mt-2 w-full text-left tabular-nums">
          <thead>
            <tr>
              {["Run", "Date", "This run", "Running"].map((h) => (
                <th key={h} scope="col" className="border-b py-1 pr-3 font-medium">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {points.map((p) => (
              <tr key={p.run}>
                <td className="border-b py-1 pr-3">{p.run}</td>
                <td className="border-b py-1 pr-3">{formatDay(p.date)}</td>
                <td className="border-b py-1 pr-3">{p.run_rate == null ? "—" : pct(p.run_rate)}</td>
                <td className="border-b py-1">{p.running == null ? "—" : pct(p.running)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </figure>
  );
}
