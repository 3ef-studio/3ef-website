// components/idea-forge/PortfolioVisual.tsx
//
// Visual for the Idea Forge entry on /portfolio, drawn from the live snapshot.

import Link from "next/link";
import { EagleFlock } from "@/components/idea-forge/Eagles";
import { Sparks } from "@/components/idea-forge/Sparks";
import type { IdeaForgeSnapshot } from "@/lib/ideaForge";

export function PortfolioVisual({ snapshot }: { snapshot: IdeaForgeSnapshot }) {
  return (
    <Link
      href="/portfolio/idea-forge"
      className="flex flex-col gap-5 rounded-xl border border-[#6b2f13] bg-[#04060b] p-5 transition-colors hover:border-[#ee6c2b]"
    >
      <EagleFlock className="h-20 w-auto self-start" />
      <Sparks snapshot={snapshot} compact />
      <span className="font-semibold">
        {snapshot.totals.ideas_sent} ideas, {snapshot.plans.length} planned
      </span>
    </Link>
  );
}
