// app/about/page.tsx
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Band, PageTop } from "@/components/ui-blocks";

export const metadata: Metadata = {
  title: "About",
  description: "Three Eagles Forge is a personal project lab for software experiments and applied AI, explored by building.",
  alternates: { canonical: "/about" },
};

const PRINCIPLES = [
  ["Explore by building.", "A working version answers more than a plan does."],
  ["Start with a question.", "Each project needs a real problem and something I don’t know yet."],
  ["Keep steps small and reversible.", "It should always be cheap to stop."],
  ["Parking a project is normal.", "It means the question got answered, or stopped mattering."],
  ["Write down what happened.", "Decisions, trade-offs and mistakes are part of the work."],
];

export default function AboutPage() {
  return (
    <>
      <PageTop
        title="About the lab"
        intro="Three Eagles Forge (3EF) is my personal lab for software ideas, applied AI and small tools. I build things, test them, and write down what I learn."
      />
      <Band id="how" title="How it works">
        <ul>
          {PRINCIPLES.map(([rule, why]) => (
            <li key={rule} className="border-t py-3.5"><strong>{rule}</strong> {why}</li>
          ))}
        </ul>
      </Band>
      <Band id="ai" title="Built with AI, reviewed by me" tone="white">
        <div className="max-w-[42em] space-y-4">
          <p>
            Claude writes most of the code here. I choose what to build, set the limits, review the work and decide what ships.
          </p>
          <p>
            Some agents also run on a schedule. <Link href="/portfolio/idea-forge" className="link">Idea Forge</Link> shows
            three of them at work, including how often they agree with me.
          </p>
        </div>
      </Band>
      <Band id="name" title="About the name" tone="navy">
        <div className="flex flex-wrap items-center gap-x-10 gap-y-6">
          <p className="max-w-[34em] flex-[2_1_320px]">
            A forge turns rough material into something useful through heat, pressure and repetition. Ideas take shape here
            the same way.
          </p>
          <Image src="/brand/eagles-on-navy.svg" alt="The Three Eagles Forge mark" width={638} height={436} unoptimized className="h-auto w-52" />
        </div>
      </Band>
      <Band id="who" title="Who’s behind it">
        <p className="max-w-[42em]">
          I’m Paul, in Chicago. The best places to follow it are{" "}
          <a href="https://x.com/3EF_Studio" className="link">X</a> and{" "}
          <a href="https://github.com/3ef-studio" className="link">GitHub</a>.
        </p>
      </Band>
    </>
  );
}
