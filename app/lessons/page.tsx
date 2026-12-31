// app/lessons/page.tsx
import type { Metadata } from "next";
import { CollapsibleSection } from "@/components/Collapse";
import { PageTop } from "@/components/ui-blocks";
import { LESSONS, QUESTIONS } from "@/lib/lessons";

export const metadata: Metadata = {
  title: "Lessons",
  description: "What I learned building with AI agents, and what I changed because of it.",
  alternates: { canonical: "/lessons" },
};

const TONES = ["bg-flame-dark text-white", "bg-navy-mid text-white", "bg-teal text-white"];

export default function LessonsPage() {
  return (
    <>
      <PageTop
        title="Lessons, and what I changed because of them"
        intro="A lesson only goes here if it changed how I work. Each one names the project that taught it."
      />
      <div className="wrap section-y grid grid-cols-[repeat(auto-fit,minmax(min(100%,330px),1fr))] gap-[22px]">
        {LESSONS.map((l, i) => (
          <article key={l.title} className={`flex flex-col gap-3.5 rounded-lg p-[clamp(22px,2.6vw,34px)] ${TONES[i] ?? "bg-white"}`}>
            <p className="text-[15px]">{l.project}, {l.when}</p>
            <h2 className="text-balance font-heading text-[clamp(26px,2.6vw,33px)] font-bold leading-[1.1]">{l.title}</h2>
            <p>{l.story}</p>
            <p className={`mt-auto border-t pt-3.5 ${i < TONES.length ? "border-white/50" : ""}`}>
              <strong>What changed:</strong> {l.changed}
            </p>
          </article>
        ))}
      </div>
      <CollapsibleSection
        id="path"
        title="The path so far"
        className="bg-navy-deep text-cream"
        innerClassName="wrap section-y"
        headingClassName="h2 max-md:!text-2xl"
      >
        <p className="mb-7 mt-3 max-w-[36em] text-mist">The question behind each project, and the short answer.</p>
        <ol>
          {QUESTIONS.map((q) => (
            <li key={q.question} className="flex flex-wrap gap-x-8 gap-y-1 border-t border-[#34546D] py-5">
              <div className="flex-[0_0_140px] font-bold text-teal-pale">{q.when}</div>
              <div className="min-w-0 flex-[2_1_340px] max-sm:basis-full">
                <h3 className="h3">{q.question}</h3>
                <p className="mt-0.5 text-mist">{q.project}</p>
              </div>
              <p className="min-w-0 flex-[1.4_1_260px]">{q.answer}</p>
            </li>
          ))}
        </ol>
      </CollapsibleSection>
    </>
  );
}
