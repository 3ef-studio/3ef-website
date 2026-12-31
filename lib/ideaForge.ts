// lib/ideaForge.ts
//
// Loader and schema for the Idea Forge snapshot (data/idea-forge/snapshot.json).
// The snapshot is written by the Idea Scout publish pass (see
// docs/IDEA_FORGE_DESIGN.md) — treat it as read-only pipeline output.
// An invalid snapshot throws at build time, so a bad publish fails the
// deployment and the last good one stays live.

import { z } from "zod";
import rawLinks from "@/data/idea-forge/links.json";
import raw from "@/data/idea-forge/snapshot.json";

const rate = z.number().min(0).max(1);
const budget = z.object({ searches: z.number().int(), fetches: z.number().int() });

const snapshotSchema = z.object({
  schema: z.literal(1),
  generated_at: z.string(),
  source_commit: z.string(),
  trial: z.object({ label: z.string(), week: z.number().int(), of: z.number().int() }),
  passes: z.array(
    z.object({
      id: z.string(),
      name: z.string(),
      cadence: z.string(),
      summary: z.string(),
      writes: z.string(),
    }),
  ),
  skills: z.array(
    z.object({
      name: z.string(),
      group: z.enum(["source", "review", "refinement"]),
      description: z.string(),
      budget: budget.nullable(),
      budget_note: z.string().nullable(),
      runs: z.number().int().nullable(),
      last_run: z.string().nullable(),
      avg_rating: z.number().nullable(),
      rated: z.number().int().nullable(),
    }),
  ),
  totals: z.object({
    runs: z.number().int(),
    ideas_sent: z.number().int(),
    rated: z.number().int(),
    awaiting: z.number().int(),
    plans: z.number().int(),
  }),
  calibration: z.array(
    z.object({
      run: z.string(),
      date: z.string(),
      run_rate: rate.nullable(),
      running: rate.nullable(),
    }),
  ),
  scout_within1: rate.nullable(),
  scout_within1_n: z.number().int(),
  latest_run: z.object({
    run: z.string(),
    date: z.string(),
    ideas_sent: z.number().int(),
    ratings_recorded: z.number().int(),
    avg_overall: z.number().nullable(),
    domain: z.string().nullable(),
    skills: z.array(
      z.object({
        name: z.string(),
        signals: z.number().int(),
        searches: z.number().int().nullable(),
        fetches: z.number().int().nullable(),
        budget: budget.nullable(),
        problems_noted: z.boolean(),
      }),
    ),
  }),
  health: z.object({
    status: z.enum(["ok", "warning"]),
    summary: z.string(),
    warnings: z.array(z.string()),
  }),
  review: z.object({
    reviews: z.number().int(),
    ideas_reviewed: z.number().int(),
    owner_within1: rate.nullable(),
    owner_within1_n: z.number().int(),
    plan_requests: z.number().int(),
  }),
  lessons: z.object({
    accepted: z.number().int(),
    proposed: z.number().int(),
    rejected: z.number().int(),
    retired: z.number().int(),
  }),
  plans: z.array(
    z.object({
      name: z.string(),
      pitch: z.string(),
      planned: z.string(),
      revisions: z.number().int(),
      recommendation: z.enum(["go", "no-go", "experiment"]).nullable(),
      open_questions: z.number().int().nullable(),
    }),
  ),
  experiments: z.array(
    z.object({
      id: z.string(),
      title: z.string(),
      status: z.string(),
      date: z.string().nullable(),
      conclusion: z.string().nullable(),
    }),
  ),
  changes: z.array(
    z.object({
      date: z.string(),
      kind: z.enum(["weights", "lesson", "plan"]),
      text: z.string(),
    }),
  ),
});

export type IdeaForgeSnapshot = z.infer<typeof snapshotSchema>;
export type IdeaForgeSkill = IdeaForgeSnapshot["skills"][number];

/** Parse the snapshot; throws (failing the build) if it doesn't match the schema. */
export function getIdeaForgeSnapshot(): IdeaForgeSnapshot {
  const parsed = snapshotSchema.safeParse(raw);
  if (!parsed.success) {
    throw new Error(
      `data/idea-forge/snapshot.json does not match the Idea Forge schema:\n${z.prettifyError(parsed.error)}`,
    );
  }
  return parsed.data;
}

// Hand-edited, unlike the snapshot: the plan's name exactly as the page shows it → its site.
const linksSchema = z.record(z.string(), z.url({ protocol: /^https$/ }));

/**
 * Site links by plan name, from data/idea-forge/links.json. An invalid URL fails
 * the build; a name with no matching plan only warns, so an agent renaming or
 * dropping an idea can't block a publish.
 */
export function getIdeaLinks(plans: IdeaForgeSnapshot["plans"]): Map<string, string> {
  const parsed = linksSchema.safeParse(rawLinks);
  if (!parsed.success) {
    throw new Error(`data/idea-forge/links.json is invalid:\n${z.prettifyError(parsed.error)}`);
  }
  const links = new Map(Object.entries(parsed.data));
  for (const name of links.keys()) {
    if (!plans.some((p) => p.name === name)) console.warn(`data/idea-forge/links.json: no plan named "${name}"`);
  }
  return links;
}

/** Days between the snapshot's generation time and `now`. */
export function snapshotAgeDays(snapshot: IdeaForgeSnapshot, now: Date = new Date()): number {
  return Math.floor((now.getTime() - new Date(snapshot.generated_at).getTime()) / 86_400_000);
}

export const STALE_AFTER_DAYS = 10;

/** "Dec 20" (or "Dec 20, 2026") from an ISO date or timestamp. */
export function formatDay(iso: string, withYear = false): string {
  return new Date(iso.length === 10 ? `${iso}T12:00:00Z` : iso).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: withYear ? "numeric" : undefined,
    timeZone: "UTC",
  });
}

/**
 * The agents write about "the owner"; the page speaks as "I".
 * "ideas the owner rated" → "ideas I rated", "the owner's plans" → "my plans".
 */
export function inFirstPerson(text: string): string {
  return text
    .replace(/\b(?:the|this) owner's\b/g, "my")
    .replace(/\bthe owner has\b/g, "I have")
    .replace(/\bthe owner (approve|comment|rate|ask|accept|request)s\b/g, "I $1")
    .replace(/\bthe owner (?=\w+ed\b)/g, "I ")
    .replace(/\b(?:the|this) owner\b/g, "me");
}

export type ChangeDay = { date: string; items: { kind: "weights" | "lesson" | "plan"; text: string }[] };

/** Groups the change list by day (order kept), merging same-day plans and lessons into one line each. */
export function changesByDay(changes: IdeaForgeSnapshot["changes"]): ChangeDay[] {
  return [...new Set(changes.map((c) => c.date))].map((date) => {
    const items: ChangeDay["items"] = [];
    const plans: string[] = [];
    const lessons = new Map<string, string[]>();
    for (const c of changes.filter((x) => x.date === date)) {
      const plan = c.kind === "plan" && /^Plan written: (.+?)\.?$/.exec(c.text);
      const lesson = c.kind === "lesson" && /^Lesson (\S+) \(.*\) (\w+)\.?$/.exec(c.text);
      if (plan) plans.push(plan[1]);
      else if (lesson) lessons.set(lesson[2], [...(lessons.get(lesson[2]) ?? []), lesson[1]]);
      else items.push({ kind: c.kind, text: c.text.replace(/\.$/, "") });
    }
    for (const [status, ids] of lessons)
      items.push({ kind: "lesson", text: `${ids.length === 1 ? "Lesson" : "Lessons"} ${status}: ${ids.join(", ")}` });
    if (plans.length) items.push({ kind: "plan", text: `${plans.length === 1 ? "Plan" : "Plans"} written: ${plans.join(", ")}` });
    return { date, items };
  });
}
