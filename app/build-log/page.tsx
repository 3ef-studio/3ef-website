// app/build-log/page.tsx
import type { Metadata } from "next";
import BuildLogWeeks from "@/components/BuildLogWeeks";
import { PageTop } from "@/components/ui-blocks";
import { getActivity, getBuildLog, projectName, shortDay } from "@/lib/activity";

export const metadata: Metadata = {
  title: "Build log",
  description: "What got merged each week across Three Eagles Forge projects, in plain words, with what I learned from it.",
  alternates: { canonical: "/build-log" },
};

function WeekChart() {
  const { weeks, through } = getActivity();
  const max = Math.max(...weeks.map((w) => w.commits));
  const last = weeks.length - 1;
  return (
    <figure className="mt-9">
      <div
        role="img"
        aria-label={`Commits per week. ${weeks.map((w) => `Week of ${shortDay(w.start)}: ${w.commits}`).join(", ")}.`}
        className="grid items-end gap-1 border-b border-navy-line"
        style={{ gridTemplateColumns: `repeat(${weeks.length}, minmax(0, 1fr))` }}
      >
        {weeks.map((w, i) => (
          <div key={w.start} className="flex h-32 flex-col items-center justify-end gap-1 text-[13px] tabular-nums text-mist">
            <span>{w.commits}</span>
            <span
              className={`w-full max-w-[54px] rounded-t-[3px] ${i === last ? "bg-flame" : "bg-teal-light"}`}
              style={{ height: 3 + Math.round((w.commits / max) * 91) }}
            />
          </div>
        ))}
      </div>
      <figcaption className="mt-2 flex justify-between text-sm text-mist">
        <span>Week of {shortDay(weeks[0].start)}</span>
        <span className="max-sm:hidden">Commits per week, all projects, through {shortDay(through)}</span>
        <span className="sm:hidden">Commits per week</span>
        <span>{shortDay(weeks[last].start)}</span>
      </figcaption>
    </figure>
  );
}

export default function BuildLogPage() {
  const weeks = getBuildLog();
  const ids = [...new Set(weeks.flatMap((w) => w.entries.map((e) => e.project)))];
  return (
    <>
      <PageTop
        title="Build log"
        intro="What got merged each week, in plain words, with what I learned from it. Written from real pull requests."
      >
        <WeekChart />
      </PageTop>
      <BuildLogWeeks weeks={weeks} projects={ids.map((id) => ({ id, name: projectName(id) }))} />
    </>
  );
}
