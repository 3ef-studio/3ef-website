// components/BuildLogWeeks.tsx
"use client";

import Link from "next/link";
import { CollapsibleSection } from "@/components/Collapse";
import { useState } from "react";
import type { LogWeek } from "@/lib/activity";

export default function BuildLogWeeks({ weeks, projects }: { weeks: LogWeek[]; projects: { id: string; name: string }[] }) {
  const [selected, setSelected] = useState<string | null>(null);
  const names = new Map(projects.map((p) => [p.id, p.name]));
  const shown = weeks
    .map((w) => ({ ...w, entries: w.entries.filter((e) => !selected || e.project === selected) }))
    .filter((w) => w.entries.length > 0);

  return (
    <div className="wrap pb-[clamp(48px,6vw,84px)] pt-[clamp(28px,4vw,44px)]">
      <div role="group" aria-label="Show one project" className="flex flex-wrap gap-2.5">
        {[{ id: null, name: "Everything" }, ...projects].map((p) => (
          <button
            key={p.name}
            type="button"
            aria-pressed={selected === p.id}
            onClick={() => setSelected(p.id)}
            className={`min-h-11 rounded-md border-2 border-ink px-[18px] py-2 text-base font-semibold ${selected === p.id ? "bg-ink text-white" : "hover:bg-white"}`}
          >
            {p.name}
          </button>
        ))}
      </div>
      {shown.map((w, i) => (
        <CollapsibleSection
          // A new key per filter, so choosing a project opens its weeks
          key={`${w.start}-${selected}`}
          id={`week-${w.start}`}
          title={w.label}
          defaultOpen={i === 0 || selected !== null}
          className="mt-11 border-t-[3px] border-ink max-md:mt-5"
          innerClassName="flex flex-wrap gap-x-12 gap-y-3.5 pt-[18px]"
          headClassName="min-w-0 flex-[1_1_200px] max-md:basis-full"
          headingClassName="font-heading text-[25px] font-bold leading-tight"
          note={w.commits != null && <p className="text-[15px] text-slate md:mt-1.5">{w.commits} commits in all repos</p>}
          contentClassName="flex min-w-0 flex-[4_1_520px] flex-col gap-[30px] max-md:basis-full"
        >
          {w.entries.map((e) => (
            <article key={e.title}>
              <div className="flex flex-wrap gap-x-3.5 text-[15px]">
                {e.project === "website" ? (
                  <span className="font-bold text-navy-mid">{names.get(e.project)}</span>
                ) : (
                  <Link
                    href={`/portfolio/${e.project}`}
                    className={`font-bold underline-offset-2 hover:underline ${e.project === "idea-forge" ? "text-flame-text" : "text-teal-dark"}`}
                  >
                    {names.get(e.project)}
                  </Link>
                )}
                <span className="text-slate">{e.ref}</span>
              </div>
              <h3 className="mb-1 mt-0.5 font-heading text-2xl font-semibold leading-tight">{e.title}</h3>
              <p className="max-w-[40em]">{e.text}</p>
              {e.learned && (
                <p className="mt-3 max-w-[38em] rounded-md bg-white px-4 py-3">
                  <strong className="text-teal-dark">Learned:</strong> {e.learned}
                </p>
              )}
            </article>
          ))}
        </CollapsibleSection>
      ))}
    </div>
  );
}
