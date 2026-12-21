// lib/ideaForge.ts
//
// Loader and schema for the Idea Forge snapshot (data/idea-forge/snapshot.json).
// The snapshot is written by the Idea Scout publish pass (see
// docs/IDEA_FORGE_DESIGN.md) — treat it as read-only pipeline output.
// An invalid snapshot throws at build time, so a bad publish fails the
// deployment and the last good one stays live.

import { z } from "zod";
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

/** Days between the snapshot's generation time and `now`. */
export function snapshotAgeDays(snapshot: IdeaForgeSnapshot, now: Date = new Date()): number {
  return Math.floor((now.getTime() - new Date(snapshot.generated_at).getTime()) / 86_400_000);
}

export const STALE_AFTER_DAYS = 10;
