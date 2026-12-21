// app/portfolio/idea-forge/page.tsx
//
// Idea Forge: a live view of the Idea Scout agents. All numbers and per-run
// content come from data/idea-forge/snapshot.json, which the Idea Scout publish
// pass updates weekly. Prose on this page is hand-written. See
// docs/IDEA_FORGE_DESIGN.md.

import type { Metadata } from "next";
import Link from "next/link";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { BudgetUse, CalibrationChart, SkillRatingBars } from "@/components/idea-forge/charts";
import {
  getIdeaForgeSnapshot,
  snapshotAgeDays,
  STALE_AFTER_DAYS,
  type IdeaForgeSkill,
} from "@/lib/ideaForge";

export const metadata: Metadata = {
  title: "Idea Forge | Three Eagles Forge",
  description:
    "A live view of the Idea Scout agents: what they do, how well they're working, and what they've found lately.",
  alternates: { canonical: "/portfolio/idea-forge" },
};

// Re-render daily so the "last updated" age and staleness note stay true
// between weekly publishes.
export const revalidate = 86400;

const pct = (x: number | null) => (x == null ? "—" : `${Math.round(x * 100)}%`);
const fmtDate = (iso: string) =>
  new Date(iso.length === 10 ? `${iso}T12:00:00Z` : iso).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  });

const PIPELINE = [
  "Source skills",
  "Generator",
  "Evaluator",
  "Weekly batch",
  "Owner rates",
  "Planner",
];

const GROUP_LABEL: Record<IdeaForgeSkill["group"], { title: string; blurb: string }> = {
  source: { title: "Source skills", blurb: "Used by the Scout to gather raw signals. A few are chosen each run." },
  review: { title: "Review skills", blurb: "Used by the Review pass to challenge each idea." },
  refinement: { title: "Refinement skills", blurb: "Used by the Refinement pass to research a plan's open questions." },
};

const REC_LABEL = { go: "Go", "no-go": "No-go", experiment: "Run an experiment" } as const;

function Stat({ label, value, note }: { label: string; value: string; note?: string }) {
  return (
    <div className="rounded-2xl border border-border bg-card p-4">
      <div className="text-xs uppercase tracking-wide text-muted-foreground">{label}</div>
      <div className="mt-1 text-2xl font-semibold tabular-nums">{value}</div>
      {note && <div className="mt-1 text-xs text-muted-foreground">{note}</div>}
    </div>
  );
}

function SectionHeading({ id, title, children }: { id: string; title: string; children?: React.ReactNode }) {
  return (
    <div className="space-y-2">
      <h2 id={id} className="scroll-mt-24 text-2xl font-semibold tracking-tight">
        {title}
      </h2>
      {children && <p className="max-w-3xl text-muted-foreground">{children}</p>}
    </div>
  );
}

export default function IdeaForgePage() {
  const s = getIdeaForgeSnapshot();
  const age = snapshotAgeDays(s);
  const stale = age > STALE_AFTER_DAYS;
  const groups = (["source", "review", "refinement"] as const).map((g) => ({
    group: g,
    skills: s.skills.filter((k) => k.group === g),
  }));

  return (
    <main className="py-10">
      <div className="container mx-auto max-w-5xl space-y-14 px-4">
        {/* Hero */}
        <section className="relative overflow-hidden rounded-3xl border border-border bg-card px-6 py-12 text-center sm:px-10">
          <div className="pointer-events-none absolute inset-0">
            <div className="absolute -top-24 left-1/2 h-72 w-72 -translate-x-1/2 rounded-full bg-accent/10 blur-3xl" />
            <div className="absolute -bottom-24 left-8 h-72 w-72 rounded-full bg-sky-500/10 blur-3xl" />
            <div className="absolute inset-0 bg-gradient-to-b from-background/0 via-background/30 to-background/70" />
          </div>
          <div className="relative space-y-4">
            <p className="text-sm text-muted-foreground">
              <Link href="/portfolio" className="hover:text-foreground hover:underline">
                Projects
              </Link>{" "}
              / Idea Forge
            </p>
            <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">Idea Forge</h1>
            <p className="mx-auto max-w-2xl text-muted-foreground">
              A small team of scheduled AI agents, the Idea Scout agents, looks for new coding-project ideas every
              week, grades them against a written rubric, argues with itself about them, and plans only the ones
              I approve. It learns from my ratings. This page is updated by the agents after each weekly run.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-2 text-xs">
              <Badge variant="secondary">
                {s.trial.label} · week {s.trial.week} of {s.trial.of}
              </Badge>
              <Badge variant="outline">
                Updated {fmtDate(s.generated_at)} after run {s.latest_run.run}
              </Badge>
            </div>
            {stale && (
              <p
                role="status"
                className="mx-auto max-w-xl rounded-lg border border-amber-500/40 bg-amber-500/10 px-3 py-2 text-sm text-amber-200"
              >
                ⚠ Last updated {age} days ago. The agents may be paused.
              </p>
            )}
          </div>
          <nav className="relative mt-6 flex flex-wrap justify-center gap-4 text-sm" aria-label="On this page">
            <a href="#agents" className="text-accent hover:underline">The agents</a>
            <a href="#health" className="text-accent hover:underline">Health &amp; performance</a>
            <a href="#results" className="text-accent hover:underline">Recent results</a>
          </nav>
        </section>

        {/* 1. The agents */}
        <section className="space-y-6">
          <SectionHeading id="agents" title="The agents">
            Three passes, each a separate scheduled or on-demand session with its own instructions and its own
            limits on what it may change. Everything they read and learn lives in one repository.
          </SectionHeading>

          <ol className="flex flex-wrap items-center gap-2 text-sm" aria-label="Weekly pipeline">
            {PIPELINE.map((step, i) => (
              <li key={step} className="flex items-center gap-2">
                <span className="rounded-full border border-border bg-card px-3 py-1">{step}</span>
                {i < PIPELINE.length - 1 && <span aria-hidden className="text-muted-foreground">→</span>}
              </li>
            ))}
          </ol>
          <p className="-mt-3 text-xs text-muted-foreground">
            The Review pass reads each batch about two hours after the Scout. The Refinement pass deepens plans when
            I comment on them.
          </p>

          <div className="grid gap-4 md:grid-cols-3">
            {s.passes.map((p) => (
              <Card key={p.id} className="border-border">
                <CardHeader className="pb-2">
                  <CardTitle className="text-lg">{p.name}</CardTitle>
                  <CardDescription>{p.cadence}</CardDescription>
                </CardHeader>
                <CardContent className="space-y-2 text-sm">
                  <p>{p.summary}</p>
                  <p className="text-xs text-muted-foreground">
                    <span className="font-medium text-foreground">Writes:</span> {p.writes}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>

          {groups.map(({ group, skills }) => (
            <div key={group} className="space-y-3">
              <h3 className="text-lg font-semibold">
                {GROUP_LABEL[group].title}{" "}
                <span className="text-sm font-normal text-muted-foreground">({skills.length})</span>
              </h3>
              <p className="text-sm text-muted-foreground">{GROUP_LABEL[group].blurb}</p>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {skills.map((k) => (
                  <div key={k.name} className="flex flex-col gap-2 rounded-xl border border-border bg-card p-4">
                    <div className="font-mono text-sm">{k.name}</div>
                    <p className="text-sm text-muted-foreground">{k.description}</p>
                    <div className="mt-auto space-y-0.5 pt-1 text-xs text-muted-foreground">
                      <div>
                        Budget:{" "}
                        {k.budget
                          ? `${k.budget.searches} searches, ${k.budget.fetches} page fetches per run`
                          : (k.budget_note ?? "set by the pass")}
                      </div>
                      {group === "source" && (
                        <div>
                          {k.runs ? `${k.runs} runs, last ${k.last_run}` : "Not run yet"}
                          {k.avg_rating != null && ` · avg rating ${k.avg_rating.toFixed(2)} (n=${k.rated})`}
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </section>

        {/* 2. Health & performance */}
        <section className="space-y-6">
          <SectionHeading id="health" title="Health & performance">
            Whether the agents are running, staying within their research budgets, and agreeing with me. Everything
            here is reported by the agents&apos; own logs and checked by scripts, not by the agents&apos; say-so.
          </SectionHeading>

          <div className="grid grid-cols-2 gap-3 md:grid-cols-5">
            <Stat label="Runs" value={String(s.totals.runs)} />
            <Stat label="Ideas sent" value={String(s.totals.ideas_sent)} />
            <Stat label="Rated" value={String(s.totals.rated)} note={`${s.totals.awaiting} awaiting`} />
            <Stat label="Plans" value={String(s.totals.plans)} />
            <Stat
              label="Scout agrees"
              value={pct(s.scout_within1)}
              note={`within 1 point of me, n=${s.scout_within1_n}`}
            />
          </div>

          <div
            className={`flex items-start gap-3 rounded-2xl border p-4 text-sm ${
              s.health.status === "ok" ? "border-emerald-500/40 bg-emerald-500/5" : "border-amber-500/40 bg-amber-500/5"
            }`}
          >
            <span aria-hidden className="text-lg leading-none">
              {s.health.status === "ok" ? "✓" : "⚠"}
            </span>
            <div className="space-y-1">
              <div className="font-medium">
                Health after {s.latest_run.run}: {s.health.status === "ok" ? "OK" : s.health.summary}
              </div>
              {s.health.warnings.length > 0 && (
                <ul className="list-disc space-y-0.5 pl-5 text-muted-foreground">
                  {s.health.warnings.map((w) => (
                    <li key={w}>{w}</li>
                  ))}
                </ul>
              )}
            </div>
          </div>

          <Card className="border-border">
            <CardHeader className="pb-2">
              <CardTitle className="text-lg">Calibration</CardTitle>
              <CardDescription>
                Share of rated ideas where the Scout&apos;s score landed within one point of my 1–5 rating.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <CalibrationChart points={s.calibration} />
            </CardContent>
          </Card>

          <div className="grid gap-4 lg:grid-cols-2">
            <Card className="border-border">
              <CardHeader className="pb-2">
                <CardTitle className="text-lg">Which sources pay off</CardTitle>
                <CardDescription>My average rating of ideas from each source skill.</CardDescription>
              </CardHeader>
              <CardContent>
                <SkillRatingBars skills={s.skills} />
              </CardContent>
            </Card>

            <div className="space-y-4">
              <Card className="border-border">
                <CardHeader className="pb-2">
                  <CardTitle className="text-lg">Review agent</CardTitle>
                  <CardDescription>An independent second opinion on each batch. Reported only.</CardDescription>
                </CardHeader>
                <CardContent className="grid grid-cols-3 gap-3 text-sm">
                  <div>
                    <div className="text-2xl font-semibold tabular-nums">{s.review.reviews}</div>
                    <div className="text-xs text-muted-foreground">batches reviewed ({s.review.ideas_reviewed} ideas)</div>
                  </div>
                  <div>
                    <div className="text-2xl font-semibold tabular-nums">{pct(s.review.owner_within1)}</div>
                    <div className="text-xs text-muted-foreground">
                      within 1 point of me, rated before reading it (n={s.review.owner_within1_n})
                    </div>
                  </div>
                  <div>
                    <div className="text-2xl font-semibold tabular-nums">{s.review.plan_requests}</div>
                    <div className="text-xs text-muted-foreground">plan requests</div>
                  </div>
                </CardContent>
              </Card>
              <Card className="border-border">
                <CardHeader className="pb-2">
                  <CardTitle className="text-lg">Learning loop</CardTitle>
                  <CardDescription>
                    Lessons drafted from my feedback. Only I accept or retire one.
                  </CardDescription>
                </CardHeader>
                <CardContent className="grid grid-cols-3 gap-3 text-sm">
                  {(
                    [
                      ["In use", s.lessons.accepted],
                      ["Proposed", s.lessons.proposed],
                      ["Retired", s.lessons.retired],
                    ] as const
                  ).map(([label, n]) => (
                    <div key={label}>
                      <div className="text-2xl font-semibold tabular-nums">{n}</div>
                      <div className="text-xs text-muted-foreground">{label}</div>
                    </div>
                  ))}
                </CardContent>
              </Card>
            </div>
          </div>

          <Card className="border-border">
            <CardHeader className="pb-2">
              <CardTitle className="text-lg">Research budget, {s.latest_run.run}</CardTitle>
              <CardDescription>
                Searches and page fetches each source skill used this run, against its budget.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <BudgetUse skills={s.latest_run.skills} />
            </CardContent>
          </Card>
        </section>

        {/* 3. Recent results & experiments */}
        <section className="space-y-6">
          <SectionHeading id="results" title="Recent results & experiments">
            What the latest run produced, which ideas I&apos;ve asked to see planned, and the experiments run to test
            them, or the agents themselves. Ideas I haven&apos;t asked to plan are counted above but not named.
          </SectionHeading>

          <Card className="border-border">
            <CardHeader className="pb-2">
              <CardTitle className="text-lg">Latest batch: {s.latest_run.run}</CardTitle>
              <CardDescription>{fmtDate(s.latest_run.date)}</CardDescription>
            </CardHeader>
            <CardContent className="grid gap-3 text-sm sm:grid-cols-4">
              <div>
                <div className="text-2xl font-semibold tabular-nums">{s.latest_run.ideas_sent}</div>
                <div className="text-xs text-muted-foreground">ideas sent</div>
              </div>
              <div>
                <div className="text-2xl font-semibold tabular-nums">{s.latest_run.avg_overall ?? "—"}</div>
                <div className="text-xs text-muted-foreground">average Scout score (0–100)</div>
              </div>
              <div>
                <div className="text-2xl font-semibold tabular-nums">{s.latest_run.ratings_recorded}</div>
                <div className="text-xs text-muted-foreground">ratings recorded from the previous batch</div>
              </div>
              <div>
                <div className="text-sm font-medium">{s.latest_run.skills.map((k) => k.name).join(", ")}</div>
                <div className="text-xs text-muted-foreground">
                  skills used{s.latest_run.domain ? ` · new domain explored: ${s.latest_run.domain}` : ""}
                </div>
              </div>
            </CardContent>
          </Card>

          <div className="space-y-3">
            <h3 className="text-lg font-semibold">
              Planned ideas <span className="text-sm font-normal text-muted-foreground">({s.plans.length})</span>
            </h3>
            <div className="grid gap-3 md:grid-cols-2">
              {s.plans.map((p) => (
                <div key={p.name} className="flex flex-col gap-2 rounded-xl border border-border bg-card p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="font-semibold">{p.name}</div>
                    <Badge variant={p.recommendation ? "secondary" : "outline"} className="shrink-0">
                      {p.recommendation ? REC_LABEL[p.recommendation] : "Plan written"}
                    </Badge>
                  </div>
                  <p className="text-sm text-muted-foreground">{p.pitch}</p>
                  <div className="mt-auto text-xs text-muted-foreground">
                    Planned {fmtDate(p.planned)}
                    {p.revisions > 0 &&
                      ` · ${p.revisions} refinement${p.revisions === 1 ? "" : "s"}${
                        p.open_questions != null ? ` · ${p.open_questions} open questions` : ""
                      }`}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="grid gap-4 lg:grid-cols-2">
            <Card className="border-border">
              <CardHeader className="pb-2">
                <CardTitle className="text-lg">Experiments</CardTitle>
                <CardDescription>Time-boxed tests that reduce uncertainty before I invest more.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4 text-sm">
                {s.experiments.length === 0 && <p className="text-muted-foreground">None yet.</p>}
                {s.experiments.map((e) => (
                  <div key={e.id} className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs text-muted-foreground">EXP-{e.id}</span>
                      <span className="font-medium">{e.title}</span>
                      <Badge variant="outline" className="capitalize">
                        {e.status}
                        {e.date ? ` · ${fmtDate(e.date)}` : ""}
                      </Badge>
                    </div>
                    {e.conclusion && <p className="text-muted-foreground">{e.conclusion}</p>}
                  </div>
                ))}
              </CardContent>
            </Card>

            <Card className="border-border">
              <CardHeader className="pb-2">
                <CardTitle className="text-lg">Recent changes</CardTitle>
                <CardDescription>Rubric weight moves, lessons and plans, newest first.</CardDescription>
              </CardHeader>
              <CardContent>
                <ol className="space-y-2 text-sm">
                  {s.changes.map((c, i) => (
                    <li key={`${c.date}-${i}`} className="grid grid-cols-[6.5rem_1fr] gap-3">
                      <span className="tabular-nums text-muted-foreground">{fmtDate(c.date)}</span>
                      <span>{c.text}</span>
                    </li>
                  ))}
                </ol>
              </CardContent>
            </Card>
          </div>
        </section>

        <p className="text-center text-xs text-muted-foreground">
          Snapshot {s.source_commit} · generated {fmtDate(s.generated_at)} ·{" "}
          <Link href="/portfolio" className="hover:underline">
            back to Projects
          </Link>
        </p>
      </div>
    </main>
  );
}
