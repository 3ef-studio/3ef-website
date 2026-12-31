// lib/activity.ts
//
// Commit counts (data/activity.json) and the build log (data/build-log.json).
// Both are checked here, so a bad edit fails the build and the last good
// deployment stays live. See docs/CONTENT_MODEL.md, "Build log".

import { z } from "zod";
import rawActivity from "@/data/activity.json";
import rawLog from "@/data/build-log.json";

const day = z.iso.date();
const count = z.number().int().min(0);

const activitySchema = z
  .object({
    /** Counts include commits up to the end of this day. */
    through: day,
    first_month: z.string().regex(/^\d{4}-\d{2}$/),
    projects: z.array(z.object({ id: z.string(), name: z.string(), months: z.array(count).min(1) })).min(1),
    weeks: z.array(z.object({ start: day, commits: count })).min(1),
  })
  .refine((a) => a.projects.every((p) => p.months.length === a.projects[0].months.length), {
    error: "every project needs the same number of months",
  });

const logSchema = z.object({
  weeks: z
    .array(
      z.object({
        /** Monday of the week. */
        start: day,
        entries: z
          .array(
            z.object({
              project: z.enum(["website", "devkit", "story-forge", "cosmo", "home-advisor", "idea-forge", "tell-meter"]),
              title: z.string(),
              text: z.string(),
              learned: z.string().optional(),
              ref: z.string(),
            }),
          )
          .min(1),
      }),
    )
    .min(1),
});

export type LogEntry = z.infer<typeof logSchema>["weeks"][number]["entries"][number];
export type LogWeek = { start: string; label: string; commits: number | null; entries: LogEntry[] };

function parse<T>(schema: z.ZodType<T>, data: unknown, file: string): T {
  const result = schema.safeParse(data);
  if (!result.success) throw new Error(`${file} is invalid:\n${z.prettifyError(result.error)}`);
  return result.data;
}

const activity = parse(activitySchema, rawActivity, "data/activity.json");
const log = parse(logSchema, rawLog, "data/build-log.json");

const NAMES = new Map(activity.projects.map((p) => [p.id, p.name]));
export const projectName = (id: string) => NAMES.get(id) ?? id;

const format = (date: Date, options: Intl.DateTimeFormatOptions) =>
  date.toLocaleDateString("en-US", { timeZone: "UTC", ...options });

/** "December 21 to 27", or "December 28 to January 3" across months. */
export function weekLabel(start: string): string {
  const from = new Date(`${start}T12:00:00Z`);
  const to = new Date(from.getTime() + 6 * 86_400_000);
  const sameMonth = from.getUTCMonth() === to.getUTCMonth();
  return `${format(from, { month: "long", day: "numeric" })} to ${format(to, sameMonth ? { day: "numeric" } : { month: "long", day: "numeric" })}`;
}

export const shortDay = (iso: string) => format(new Date(`${iso}T12:00:00Z`), { month: "short", day: "numeric" });
export const longDay = (iso: string) => format(new Date(`${iso}T12:00:00Z`), { month: "long", day: "numeric", year: "numeric" });

export function getActivity() {
  const [year, month] = activity.first_month.split("-").map(Number);
  const months = activity.projects[0].months.map((_, i) =>
    format(new Date(Date.UTC(year, month - 1 + i, 15)), { month: "short", year: "numeric" }),
  );
  const projects = activity.projects.map((p) => ({ ...p, total: p.months.reduce((a, b) => a + b, 0) }));
  return {
    through: activity.through,
    months,
    projects,
    total: projects.reduce((sum, p) => sum + p.total, 0),
    weeks: activity.weeks,
  };
}

/** Newest week first. */
export function getBuildLog(): LogWeek[] {
  const commits = new Map(activity.weeks.map((w) => [w.start, w.commits]));
  return [...log.weeks]
    .sort((a, b) => b.start.localeCompare(a.start))
    .map((w) => ({ ...w, label: weekLabel(w.start), commits: commits.get(w.start) ?? null }));
}

/** One project's entries, newest first, each with its week. */
export function getProjectLog(id: string) {
  return getBuildLog().flatMap((w) => w.entries.filter((e) => e.project === id).map((e) => ({ ...e, week: w.label })));
}
