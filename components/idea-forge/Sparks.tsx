// components/idea-forge/Sparks.tsx
//
// One dot per idea the Scout has sent, drawn from the snapshot's totals. Dots
// shrink as the count grows, so the picture keeps working as weekly runs add up.

import type { IdeaForgeSnapshot } from "@/lib/ideaForge";

export type Heat = "refined" | "planned" | "rated" | "awaiting";

const HEAT_CLASS: Record<Heat, string> = {
  refined: "bg-[#ffb066] shadow-[0_0_0_2px_#7a3210,0_0_16px_3px_rgba(238,108,43,0.75)]",
  planned: "bg-[#ee6c2b] shadow-[0_0_12px_1px_rgba(238,108,43,0.45)]",
  rated: "bg-[#3a4a63]",
  awaiting: "shadow-[inset_0_0_0_2px_#7587a1]",
};

export function HeatDot({ heat, size }: { heat: Heat; size: number }) {
  return (
    <span
      aria-hidden="true"
      className={`inline-block shrink-0 rounded-full ${HEAT_CLASS[heat]}`}
      style={{ width: size, height: size }}
    />
  );
}

/** Splits every idea sent into exactly one heat, hottest first. */
export function countHeat(s: IdeaForgeSnapshot): { heat: Heat; count: number; label: string }[] {
  const refined = s.plans.filter((p) => p.revisions > 0).length;
  const rest = s.totals.ideas_sent - s.plans.length - s.totals.awaiting;
  return [
    { heat: "refined", count: refined, label: "planned, then refined" },
    { heat: "planned", count: s.plans.length - refined, label: "planned" },
    { heat: "rated", count: Math.max(0, rest), label: "rated, not planned" },
    { heat: "awaiting", count: s.totals.awaiting, label: "waiting for my rating" },
  ];
}

export function Sparks({ snapshot, compact = false }: { snapshot: IdeaForgeSnapshot; compact?: boolean }) {
  const heats = countHeat(snapshot);
  const total = snapshot.totals.ideas_sent;
  const full = total <= 90 ? 26 : total <= 200 ? 18 : total <= 450 ? 12 : 8;
  const size = compact ? Math.max(5, Math.round(full * 0.42)) : full;
  const gap = Math.max(3, Math.round(size * (compact ? 0.72 : 0.57)));
  return (
    <div
      role="img"
      aria-label={`${total} ideas sent: ${heats.map((h) => `${h.count} ${h.label}`).join("; ")}`}
      className="flex flex-wrap"
      // 15 dots a row at the full size
      style={{ gap, maxWidth: compact ? undefined : 610 }}
    >
      {heats.flatMap(({ heat, count }) =>
        Array.from({ length: count }, (_, i) => <HeatDot key={`${heat}-${i}`} heat={heat} size={size} />),
      )}
    </div>
  );
}
