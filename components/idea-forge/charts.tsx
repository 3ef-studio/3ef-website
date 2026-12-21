// components/idea-forge/charts.tsx
//
// Server-rendered SVG charts for /portfolio/idea-forge. No chart library.
// Colors: dataviz reference palette, dark steps (slot 1 blue, slot 2 orange),
// validated against the card surface (#030d26). Hover: each mark carries an
// enlarged hit target with a native <title> tooltip. Every chart has a table view.

import type { IdeaForgeSnapshot, IdeaForgeSkill } from "@/lib/ideaForge";

const SERIES_1 = "#338ced"; // blue
const SERIES_2 = "#e76624"; // orange
const GRID = "hsl(217.2 32.6% 17.5%)"; // --border
const pct = (x: number) => `${Math.round(x * 100)}%`;

function TableView({ summary, children }: { summary: string; children: React.ReactNode }) {
  return (
    <details className="mt-3 text-sm text-muted-foreground">
      <summary className="cursor-pointer select-none hover:text-foreground">{summary}</summary>
      <div className="mt-2 overflow-x-auto">{children}</div>
    </details>
  );
}

/* ---------- Calibration: per-run agreement and running agreement ---------- */

export function CalibrationChart({ points }: { points: IdeaForgeSnapshot["calibration"] }) {
  const W = 640;
  const H = 220;
  const m = { top: 16, right: 76, bottom: 28, left: 40 };
  const iw = W - m.left - m.right;
  const ih = H - m.top - m.bottom;
  const values = points.flatMap((p) => [p.run_rate, p.running]).filter((v): v is number => v != null);
  const yMin = Math.min(0.5, Math.floor(Math.min(...values, 1) * 4) / 4);
  const ticks = [yMin, (yMin + 1) / 2, 1];
  const x = (i: number) => m.left + (points.length > 1 ? (i / (points.length - 1)) * iw : iw / 2);
  const y = (v: number) => m.top + (1 - (v - yMin) / (1 - yMin)) * ih;

  const path = (key: "run_rate" | "running") => {
    let d = "";
    let pen = false;
    points.forEach((p, i) => {
      const v = p[key];
      if (v == null) {
        pen = false;
        return;
      }
      d += `${pen ? "L" : "M"}${x(i).toFixed(1)},${y(v).toFixed(1)}`;
      pen = true;
    });
    return d;
  };

  const last = points[points.length - 1];
  const lastRunIdx = [...points].reverse().findIndex((p) => p.run_rate != null);
  const lastRun = lastRunIdx >= 0 ? points[points.length - 1 - lastRunIdx] : undefined;

  return (
    <figure>
      <div className="mb-2 flex flex-wrap gap-4 text-xs text-muted-foreground" aria-hidden>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-0.5 w-4 rounded" style={{ background: SERIES_1 }} /> This run
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-0.5 w-4 rounded" style={{ background: SERIES_2 }} /> Running total
        </span>
      </div>
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="h-auto w-full"
        role="img"
        aria-label="Share of rated ideas where the Scout's score was within one point of the owner's rating, per run and running total"
      >
        {ticks.map((t) => (
          <g key={t}>
            <line x1={m.left} x2={m.left + iw} y1={y(t)} y2={y(t)} stroke={GRID} strokeWidth={1} />
            <text x={m.left - 8} y={y(t)} dy="0.32em" textAnchor="end" className="fill-muted-foreground text-[11px]">
              {pct(t)}
            </text>
          </g>
        ))}
        {points.map((p, i) =>
          i === 0 || i === points.length - 1 || i % 2 === 0 ? (
            <text
              key={p.run}
              x={x(i)}
              y={H - 8}
              textAnchor="middle"
              className="fill-muted-foreground text-[11px]"
            >
              {p.run.replace(/^\d{4}-/, "")}
            </text>
          ) : null,
        )}
        <path d={path("run_rate")} fill="none" stroke={SERIES_1} strokeWidth={2} strokeLinejoin="round" />
        <path d={path("running")} fill="none" stroke={SERIES_2} strokeWidth={2} strokeLinejoin="round" />
        {points.map((p, i) => (
          <g key={p.run}>
            {p.run_rate != null && (
              <circle cx={x(i)} cy={y(p.run_rate)} r={4} fill={SERIES_1} stroke="#030d26" strokeWidth={2} />
            )}
            {p.running != null && (
              <circle cx={x(i)} cy={y(p.running)} r={4} fill={SERIES_2} stroke="#030d26" strokeWidth={2} />
            )}
            {/* hover target: the whole column for this run */}
            <rect x={x(i) - iw / points.length / 2} y={m.top} width={iw / points.length} height={ih} fill="transparent">
              <title>
                {`${p.run} (${p.date})\nThis run: ${p.run_rate == null ? "no ratings recorded" : pct(p.run_rate)}\nRunning: ${p.running == null ? "n/a" : pct(p.running)}`}
              </title>
            </rect>
          </g>
        ))}
        {/* direct end labels */}
        {last?.running != null && (
          <text x={x(points.length - 1) + 10} y={y(last.running)} dy="0.32em" className="fill-foreground text-[11px]">
            Running {pct(last.running)}
          </text>
        )}
        {lastRun?.run_rate != null && lastRun === last && Math.abs(y(lastRun.run_rate) - y(last.running ?? 0)) > 12 && (
          <text x={x(points.length - 1) + 10} y={y(lastRun.run_rate)} dy="0.32em" className="fill-foreground text-[11px]">
            Run {pct(lastRun.run_rate)}
          </text>
        )}
      </svg>
      <TableView summary="Show as table">
        <table className="w-full text-left">
          <thead>
            <tr className="border-b border-border">
              <th className="py-1 pr-4 font-medium">Run</th>
              <th className="py-1 pr-4 font-medium">Date</th>
              <th className="py-1 pr-4 font-medium">This run</th>
              <th className="py-1 font-medium">Running</th>
            </tr>
          </thead>
          <tbody>
            {points.map((p) => (
              <tr key={p.run} className="border-b border-border/50">
                <td className="py-1 pr-4">{p.run}</td>
                <td className="py-1 pr-4">{p.date}</td>
                <td className="py-1 pr-4">{p.run_rate == null ? "—" : pct(p.run_rate)}</td>
                <td className="py-1">{p.running == null ? "—" : pct(p.running)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </TableView>
    </figure>
  );
}

/* ---------- Average owner rating per source skill ---------- */

export function SkillRatingBars({ skills }: { skills: IdeaForgeSkill[] }) {
  const rows = skills
    .filter((s) => s.group === "source")
    .sort((a, b) => (b.avg_rating ?? -1) - (a.avg_rating ?? -1));
  return (
    <figure>
      <ul className="space-y-2" aria-label="Average owner rating (1 to 5) of ideas from each source skill">
        {rows.map((s) => (
          <li
            key={s.name}
            className="grid grid-cols-[9.5rem_1fr_5.5rem] items-center gap-3 text-sm"
            title={
              s.avg_rating == null
                ? `${s.name}: no rated ideas yet`
                : `${s.name}: average ${s.avg_rating.toFixed(2)} of 5 across ${s.rated} rated ideas, ${s.runs} runs`
            }
          >
            <span className="truncate font-mono text-xs">{s.name}</span>
            <span className="relative h-3 rounded bg-muted/40">
              {s.avg_rating != null && (
                <span
                  className="absolute inset-y-0 left-0 rounded-r"
                  style={{ width: `${(s.avg_rating / 5) * 100}%`, background: SERIES_1 }}
                />
              )}
            </span>
            <span className="text-right text-xs text-muted-foreground">
              {s.avg_rating == null ? "not rated" : `${s.avg_rating.toFixed(2)} (n=${s.rated})`}
            </span>
          </li>
        ))}
      </ul>
      <figcaption className="mt-2 text-xs text-muted-foreground">
        Average owner rating, 1–5, of ideas each skill contributed to. Bars span 0–5.
      </figcaption>
    </figure>
  );
}

/* ---------- Latest run: research budget used ---------- */

export function BudgetUse({ skills }: { skills: IdeaForgeSnapshot["latest_run"]["skills"] }) {
  const Bar = ({ used, max, label }: { used: number | null; max: number | undefined; label: string }) => (
    <div className="grid grid-cols-[4.5rem_1fr_3rem] items-center gap-2 text-xs">
      <span className="text-muted-foreground">{label}</span>
      <span className="relative h-2.5 rounded bg-muted/40">
        {used != null && max ? (
          <span
            className="absolute inset-y-0 left-0 rounded-r"
            style={{ width: `${Math.min(used / max, 1) * 100}%`, background: SERIES_1 }}
          />
        ) : null}
      </span>
      <span className="text-right tabular-nums">
        {used ?? "—"}
        {max ? ` / ${max}` : ""}
      </span>
    </div>
  );
  return (
    <div className="grid gap-4 sm:grid-cols-3">
      {skills.map((s) => (
        <div key={s.name} className="space-y-1.5 rounded-xl border border-border p-3">
          <div className="flex items-center justify-between gap-2">
            <span className="font-mono text-xs">{s.name}</span>
            <span className="text-xs text-muted-foreground">{s.signals} signals</span>
          </div>
          <Bar used={s.searches} max={s.budget?.searches} label="Searches" />
          <Bar used={s.fetches} max={s.budget?.fetches} label="Page fetches" />
          {s.problems_noted && <p className="text-xs text-muted-foreground">Problems noted in the run log</p>}
        </div>
      ))}
    </div>
  );
}
