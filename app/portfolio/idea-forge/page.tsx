// app/portfolio/idea-forge/page.tsx
//
// Idea Forge: a live view of the Idea Scout agents. Every number, name, dot, bar
// and chart comes from data/idea-forge/snapshot.json, which the Idea Scout publish
// pass updates weekly. Links to an idea's own site are hand-edited in
// data/idea-forge/links.json. Prose here is hand-written, so keep it true for any
// snapshot: state a finding only when it is computed. See docs/IDEA_FORGE_DESIGN.md.

import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { CalibrationChart, Meter } from "@/components/idea-forge/charts";
import { AGENT_COLORS, Eagle, isAgentId, type AgentId } from "@/components/idea-forge/Eagles";
import { countHeat, HeatDot, Sparks } from "@/components/idea-forge/Sparks";
import {
  changesByDay,
  formatDay,
  getIdeaForgeSnapshot,
  getIdeaLinks,
  inFirstPerson,
  snapshotAgeDays,
  STALE_AFTER_DAYS,
  type IdeaForgeSkill,
  type IdeaForgeSnapshot,
} from "@/lib/ideaForge";

export const metadata: Metadata = {
  title: "Idea Forge",
  description:
    "A live view of the Idea Scout agents: what they do, how well they're working, and what they've found lately.",
  alternates: { canonical: "/portfolio/idea-forge" },
};

// Re-render daily so the staleness note stays true between weekly publishes.
export const revalidate = 86400;

type Plan = IdeaForgeSnapshot["plans"][number];

const AGENT_COPY: Record<AgentId, { job: string; group: IdeaForgeSkill["group"] }> = {
  scout: { job: "Finds the ideas", group: "source" },
  review: { job: "Argues with them", group: "review" },
  refine: { job: "Hardens the plans", group: "refinement" },
};

const REC_LABEL = { go: "Next: build it", "no-go": "No-go", experiment: "Next: run an experiment" } as const;

const PLANS_SHOWN = 9;
const PANEL = "rounded-[20px] border bg-[#071026]";

const pct = (x: number | null) => (x == null ? "—" : `${Math.round(x * 100)}%`);
const plural = (n: number, one: string) => `${n} ${one}${n === 1 ? "" : "s"}`;
const lowerFirst = (t: string) => t.charAt(0).toLowerCase() + t.slice(1);

/** A background that reaches both edges of the window from inside the centered layout. */
function FullBleed({ className, children }: { className: string; children?: React.ReactNode }) {
  return <div className={`absolute inset-y-0 left-1/2 w-screen -translate-x-1/2 ${className}`}>{children}</div>;
}

function Heading({ id, title, children }: { id: string; title: string; children: React.ReactNode }) {
  return (
    <div className="max-w-[45rem] space-y-2.5">
      <h2 id={id} className="scroll-mt-24 text-balance text-3xl font-semibold tracking-tight sm:text-[2.125rem]">
        {title}
      </h2>
      <p className="text-[1.0625rem] text-muted-foreground">{children}</p>
    </div>
  );
}

/** Link to an idea's own site; renders nothing unless one is configured. */
function SiteLink({ name, href }: { name: string; href?: string }) {
  if (!href) return null;
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-block self-start py-1 text-[0.9375rem] font-medium text-accent hover:underline"
    >
      Visit {name} <span aria-hidden="true">↗</span>
      <span className="sr-only"> (opens in a new tab)</span>
    </a>
  );
}

function RefinedPlan({ plan, href }: { plan: Plan; href?: string }) {
  const cold = plan.recommendation === "no-go";
  return (
    <article
      className={`flex flex-col gap-3.5 rounded-[20px] border p-6 sm:p-7 ${cold ? "bg-[#071026]" : "border-[#6b2f13] bg-[#1d0e08]"}`}
    >
      <div className="flex items-center gap-3.5">
        <HeatDot heat={cold ? "rated" : "refined"} size={16} />
        <h3 className="text-2xl font-semibold tracking-tight sm:text-[1.75rem]">{plan.name}</h3>
      </div>
      <p className={`text-[1.0625rem] ${cold ? "text-muted-foreground" : "text-[#ecd9cf]"}`}>{plan.pitch}</p>
      <SiteLink name={plan.name} href={href} />
      <div className="mt-auto flex flex-wrap justify-between gap-x-5 gap-y-1 pt-2 text-[0.9375rem]">
        <strong className={`font-semibold ${cold ? "" : "text-[#ffb37e]"}`}>
          {plan.recommendation ? REC_LABEL[plan.recommendation] : "Refined"}
        </strong>
        <span className={cold ? "text-muted-foreground" : "text-[#d3b8aa]"}>
          {plural(plan.revisions, "refinement")}
          {plan.open_questions != null && `, ${plural(plan.open_questions, "open question")}`}
        </span>
      </div>
    </article>
  );
}

function PlanList({ plans, links }: { plans: Plan[]; links: Map<string, string> }) {
  return (
    <div className="grid gap-x-10 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
      {plans.map((p) => (
        <article key={p.name} className="space-y-2">
          <div className="flex items-center gap-3">
            <HeatDot heat="planned" size={12} />
            <h3 className="text-[1.1875rem] font-semibold">{p.name}</h3>
          </div>
          <p className="text-[0.9375rem] text-muted-foreground">{p.pitch}</p>
          <p className="text-sm text-[#93a1b5]">Planned {formatDay(p.planned)}</p>
          <SiteLink name={p.name} href={links.get(p.name)} />
        </article>
      ))}
    </div>
  );
}

function Agreement({ agent, value, children }: { agent: AgentId; value: number | null; children: React.ReactNode }) {
  return (
    <div className="space-y-1">
      <div className="text-[3.5rem] font-semibold leading-none tracking-tighter">{pct(value)}</div>
      <div className="flex items-baseline gap-2.5 text-[0.9375rem] text-muted-foreground">
        <span
          aria-hidden="true"
          className="h-2.5 w-2.5 shrink-0 rounded-full"
          style={{ background: AGENT_COLORS[agent] }}
        />
        <span>{children}</span>
      </div>
    </div>
  );
}

function StatPanel({ title, stats, children }: { title: string; stats: [React.ReactNode, string][]; children: React.ReactNode }) {
  return (
    <article className={`flex flex-col gap-4 p-6 ${PANEL}`}>
      <h3 className="text-[1.1875rem] font-semibold">{title}</h3>
      <dl className="grid grid-cols-3 gap-3">
        {stats.map(([value, label]) => (
          <div key={label} className="flex flex-col-reverse justify-end">
            <dt className="text-sm text-muted-foreground">{label}</dt>
            <dd className="text-[1.75rem] font-semibold tracking-tight">{value}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-auto text-[0.9375rem] text-muted-foreground">{children}</p>
    </article>
  );
}

export default function IdeaForgePage() {
  const s = getIdeaForgeSnapshot();
  const links = getIdeaLinks(s.plans);
  const age = snapshotAgeDays(s);
  const run = s.latest_run;

  const newestFirst = [...s.plans].sort((a, b) => b.planned.localeCompare(a.planned));
  const refined = newestFirst.filter((p) => p.revisions > 0);
  const planned = newestFirst.filter((p) => p.revisions === 0);

  const sources = s.skills
    .filter((k) => k.group === "source")
    .sort((a, b) => (b.avg_rating ?? -1) - (a.avg_rating ?? -1));
  const ratedSources = sources.filter((k) => k.avg_rating != null);
  const best = ratedSources[0];
  const worst = ratedSources[ratedSources.length - 1];
  const smallSample = Math.min(best?.rated ?? 0, worst?.rated ?? 0) < 20;
  const usedLastRun = new Set(run.skills.map((k) => k.name));
  const withProblems = run.skills.filter((k) => k.problems_noted).length;

  return (
    <div className="font-[family-name:var(--font-geist-sans)] leading-normal">
      {/* FullBleed uses 100vw, which includes the scrollbar where one takes up space. */}
      <style>{"html{overflow-x:clip}"}</style>

      {/* Hero */}
      <section className="relative isolate">
        <FullBleed className="-z-10 overflow-hidden bg-[#04060b]">
          <div className="absolute inset-y-0 right-0 w-full max-w-[860px] opacity-45 lg:opacity-100">
            <Image
              src="/images/hero.jpg"
              alt=""
              fill
              priority
              sizes="(min-width: 860px) 860px, 100vw"
              className="object-cover object-[50%_58%]"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-[#04060b] via-[#04060b]/70 to-[#04060b]/10 sm:via-[#04060b]/45 sm:to-transparent" />
          </div>
        </FullBleed>
        <div className="mx-auto max-w-[67rem] py-16 sm:py-[4.5rem]">
          <div className="max-w-[34rem] space-y-5">
            <p className="text-[0.9375rem] text-muted-foreground">
              <Link href="/portfolio" className="hover:text-foreground hover:underline">
                Projects
              </Link>{" "}
              / Idea Forge
            </p>
            <h1 className="text-6xl font-bold leading-none tracking-tighter sm:text-7xl">Idea Forge</h1>
            <p className="text-xl text-[#dbe2ec]">
              Every week, AI agents hunt for project ideas, argue about them, and plan only the ones I approve.
            </p>
            <p className="text-[0.9375rem] text-muted-foreground">
              {s.trial.label} week {s.trial.week} of {s.trial.of}. Last run {formatDay(run.date, true)}. The agents
              update this page themselves.
            </p>
            {age > STALE_AFTER_DAYS && (
              <p role="status" className="rounded-lg border border-amber-500/40 bg-[#1c1503] px-3 py-2 text-sm text-amber-200">
                Last updated {age} days ago. The agents may be paused.
              </p>
            )}
            <nav aria-label="On this page" className="flex flex-wrap gap-3 pt-1">
              <a
                href="#plans"
                className="rounded-xl border border-transparent bg-[#ee6c2b] px-5 py-3 font-semibold text-[#160701] transition hover:brightness-110"
              >
                See what survived
              </a>
              <a
                href="#agents"
                className="rounded-xl border border-[#4a586e] bg-[#04060b]/60 px-5 py-3 font-medium transition-colors hover:border-foreground"
              >
                Meet the agents
              </a>
            </nav>
          </div>
        </div>
      </section>

      {/* Every idea so far */}
      <section className="relative isolate">
        <FullBleed className="-z-10 border-y bg-[#071026]" />
        <div className="mx-auto flex max-w-[67rem] flex-wrap items-center gap-x-16 gap-y-10 py-14">
          <div className="flex-[1_1_16rem] space-y-5">
            <h2 className="text-4xl font-semibold leading-[1.08] tracking-tight sm:text-[2.5rem]">
              {plural(s.totals.ideas_sent, "spark")},
              <br />
              {s.plans.length > 0 ? `${s.plans.length} worth heating` : "none planned yet"}
            </h2>
            <ul className="space-y-2.5 text-[0.9375rem] text-muted-foreground">
              {countHeat(s)
                .filter((h) => h.count > 0)
                .map((h) => (
                  <li key={h.heat} className="flex items-center gap-3">
                    <HeatDot heat={h.heat} size={14} />
                    <span>
                      <strong className="font-semibold text-foreground">{h.count}</strong> {h.label}
                    </span>
                  </li>
                ))}
            </ul>
          </div>
          <div className="min-w-0 flex-[2_1_24rem] space-y-6">
            <Sparks snapshot={s} />
            <p className="text-[0.9375rem] text-muted-foreground">
              One dot per idea, from {plural(s.totals.runs, "run")}.
            </p>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-[67rem] space-y-24 py-20">
        {/* Plans and experiments */}
        <section className="space-y-8">
          <Heading id="plans" title="What survived">
            Ideas I asked to see planned.
            {refined.length > 0 && " The ones up top have been back through the fire with my questions."}
          </Heading>
          {s.plans.length === 0 && <p className="text-muted-foreground">No plans yet.</p>}
          {refined.length > 0 && (
            <div className="grid gap-5 md:grid-cols-2">
              {refined.map((p) => (
                <RefinedPlan key={p.name} plan={p} href={links.get(p.name)} />
              ))}
            </div>
          )}
          {planned.length > 0 && <PlanList plans={planned.slice(0, PLANS_SHOWN)} links={links} />}
          {planned.length > PLANS_SHOWN && (
            <details>
              <summary className="cursor-pointer font-medium text-accent">
                {plural(planned.length - PLANS_SHOWN, "older plan")}
              </summary>
              <div className="pt-8">
                <PlanList plans={planned.slice(PLANS_SHOWN)} links={links} />
              </div>
            </details>
          )}
          {s.experiments.length > 0 && (
            <div className="divide-y divide-border border-y">
              {s.experiments.map((e) => (
                <div key={e.id} className="flex flex-wrap items-baseline gap-x-10 gap-y-2 py-6">
                  <span className="text-[0.9375rem] text-muted-foreground">
                    Experiment {e.id}, {e.status}
                    {e.date && ` ${formatDay(e.date)}`}
                  </span>
                  <h3 className="text-[1.1875rem] font-semibold">{e.title}</h3>
                  {e.conclusion && <p className="flex-[1_1_20rem] text-[1.0625rem]">{e.conclusion}</p>}
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Agents */}
        <section className="space-y-9">
          <Heading id="agents" title="Three eagles, three jobs">
            Each agent works in its own session, with its own instructions and its own limits on what it may change.
          </Heading>
          <div className="grid gap-5 md:grid-cols-3">
            {s.passes.map((p) => {
              const agent = isAgentId(p.id) ? p.id : null;
              const group = agent && AGENT_COPY[agent].group;
              const skills = s.skills.filter((k) => k.group === group);
              return (
                <article key={p.id} className={`flex flex-col gap-3.5 p-6 sm:p-7 ${PANEL}`}>
                  {agent && (
                    <div className="flex h-32 items-center">
                      <Eagle agent={agent} className={agent === "refine" ? "h-[5.5rem] w-auto" : "h-28 w-auto"} />
                    </div>
                  )}
                  <div>
                    <h3 className="text-[1.625rem] font-semibold leading-tight tracking-tight">{p.name}</h3>
                    {agent && <p className="text-[1.0625rem]">{AGENT_COPY[agent].job}</p>}
                  </div>
                  <p className="text-[0.9375rem] text-muted-foreground">{inFirstPerson(p.summary)}</p>
                  <p className="text-sm text-[#93a1b5]">
                    {inFirstPerson(p.cadence)}. Writes: {inFirstPerson(lowerFirst(p.writes))}.
                  </p>
                  <div className="mt-auto pt-1.5 text-[0.9375rem]">
                    {group === "source" ? (
                      <a href="#sources" className="font-medium text-accent hover:underline">
                        {plural(skills.length, "source skill")}, ranked below
                      </a>
                    ) : (
                      skills.length > 0 && (
                        <details>
                          <summary className="cursor-pointer font-medium text-accent">
                            {plural(skills.length, `${group} skill`)}
                          </summary>
                          <dl className="mt-3.5 space-y-3 text-sm">
                            {skills.map((k) => (
                              <div key={k.name}>
                                <dt className="font-mono">{k.name}</dt>
                                <dd className="text-muted-foreground">{inFirstPerson(k.description)}</dd>
                              </div>
                            ))}
                          </dl>
                        </details>
                      )
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        {/* Sources */}
        <section className="space-y-8">
          <Heading id="sources" title="Where the ideas come from">
            The Scout picks a few of these sources each run.
            {ratedSources.length > 1 &&
              ` So far I rate ideas from ${best.name} highest and ${worst.name} lowest${smallSample ? ", on small samples" : ""}.`}
          </Heading>
          <table className="w-full table-fixed border-separate border-spacing-0 text-left">
            <thead className="text-sm text-muted-foreground">
              <tr className="align-bottom [&>th]:border-b [&>th]:px-3 [&>th]:pb-3 [&>th]:font-medium">
                <th scope="col" className="w-[62%] sm:w-[46%]">Source</th>
                <th scope="col">My average rating, out of 5</th>
                <th scope="col" className="hidden w-[10%] text-right sm:table-cell">Ideas rated</th>
                <th scope="col" className="hidden w-[8%] text-right sm:table-cell">Runs</th>
                <th scope="col" className="hidden w-[13%] text-right md:table-cell">Searches + fetches allowed</th>
              </tr>
            </thead>
            <tbody>
              {sources.map((k) => (
                <tr
                  key={k.name}
                  className="align-top [&:last-child>*]:border-b-0 [&>*]:border-b [&>*]:px-3 [&>*]:py-3.5 [&>td]:tabular-nums"
                >
                  <th scope="row" className="font-normal">
                    <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
                      <span className="font-mono text-[0.9375rem]">{k.name}</span>
                      {usedLastRun.has(k.name) && (
                        <span className="rounded-md border border-[#23605a] px-1.5 text-[0.8125rem] text-[#7fe3d6]">
                          Last run
                        </span>
                      )}
                    </div>
                    <p className="mt-0.5 text-sm text-muted-foreground">{inFirstPerson(k.description)}</p>
                  </th>
                  <td>
                    {k.avg_rating != null ? (
                      <>
                        <div className="flex items-center gap-3">
                          <Meter value={k.avg_rating} max={5} className="h-2.5" />
                          <strong className="font-semibold">{k.avg_rating.toFixed(2)}</strong>
                        </div>
                        <span className="text-sm text-muted-foreground sm:hidden">{k.rated} rated</span>
                      </>
                    ) : (
                      <span className="text-[0.9375rem] text-muted-foreground">
                        {k.runs ? "Not rated yet" : "Not run yet"}
                      </span>
                    )}
                  </td>
                  <td className="hidden text-right text-[0.9375rem] sm:table-cell">{k.rated ?? "—"}</td>
                  <td className="hidden text-right text-[0.9375rem] sm:table-cell">{k.runs ?? "—"}</td>
                  <td className="hidden text-right text-[0.9375rem] md:table-cell">
                    {k.budget ? `${k.budget.searches} + ${k.budget.fetches}` : "—"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>

        {/* Health and performance */}
        <section className="space-y-9">
          <Heading id="health" title="Do they judge like I do?">
            Agreement means an agent&apos;s score landed within one point of my 1–5 rating.
          </Heading>
          <div className="flex flex-wrap items-center gap-x-16 gap-y-10">
            <div className="flex-[1_1_16rem] space-y-8">
              <Agreement agent="scout" value={s.scout_within1}>
                Scout agrees with me, across {plural(s.scout_within1_n, "idea")}
              </Agreement>
              <Agreement agent="review" value={s.review.owner_within1}>
                Review agrees with me, across {plural(s.review.owner_within1_n, "idea")} I rated before reading it
              </Agreement>
            </div>
            <div className="min-w-0 flex-[2_1_20rem]">
              <CalibrationChart points={s.calibration} />
            </div>
          </div>
          <div className="grid gap-5 md:grid-cols-3">
            <article className={`flex flex-col gap-4 p-6 ${PANEL}`}>
              <h3 className="text-[1.1875rem] font-semibold">Research budget, last run</h3>
              {run.skills.map((k) => {
                const used = (k.searches ?? 0) + (k.fetches ?? 0);
                const max = k.budget && k.budget.searches + k.budget.fetches;
                const known = k.searches != null || k.fetches != null;
                return (
                  <div key={k.name} className="space-y-1.5">
                    <div className="flex justify-between gap-3 text-[0.9375rem]">
                      <span className="font-mono text-sm">{k.name}</span>
                      <span className="shrink-0 text-muted-foreground">
                        {known ? used : "—"}
                        {max ? ` of ${max}` : ""}
                      </span>
                    </div>
                    <Meter value={used} max={max ?? 0} />
                  </div>
                );
              })}
              <p className="mt-auto text-sm text-muted-foreground">
                Searches and page fetches used.
                {withProblems > 0 && ` ${withProblems} of ${run.skills.length} logged problems.`}
              </p>
            </article>
            <StatPanel
              title={`Last run, ${formatDay(run.date)}`}
              stats={[
                [run.ideas_sent, "ideas sent"],
                [run.avg_overall ?? "—", "average score of 100"],
                [run.ratings_recorded, "earlier ideas rated"],
              ]}
            >
              {run.domain ? (
                <>
                  New territory explored: <span className="text-foreground">{run.domain}</span>
                </>
              ) : (
                `Fed by ${plural(run.skills.length, "source")}.`
              )}
            </StatPanel>
            <StatPanel
              title="What they've learned"
              stats={[
                [s.lessons.accepted, "lessons in use"],
                [s.lessons.proposed, "proposed"],
                [s.lessons.retired, "retired"],
              ]}
            >
              Drafted from my feedback. Only I accept or retire one.
            </StatPanel>
          </div>
          <div
            className={`rounded-[14px] border px-5 py-3.5 text-[0.9375rem] ${
              s.health.status === "ok" ? "border-emerald-500/40 bg-emerald-950/40" : "border-[#6b5210] bg-[#1c1503]"
            }`}
          >
            <p className="font-semibold">
              <span aria-hidden="true" className={s.health.status === "ok" ? "text-emerald-400" : "text-amber-400"}>
                {s.health.status === "ok" ? "✓" : "▲"}
              </span>{" "}
              Health after the last run: {s.health.status === "ok" ? "OK" : s.health.summary}
            </p>
            {s.health.warnings.length > 0 && (
              <ul className="mt-1 list-disc pl-9 text-muted-foreground">
                {s.health.warnings.map((w) => (
                  <li key={w}>{w}</li>
                ))}
              </ul>
            )}
          </div>
        </section>

        {/* Changes */}
        {s.changes.length > 0 && (
          <section className="space-y-8">
            <Heading id="changes" title="Lately">
              Plans, lessons and rubric changes, newest first.
            </Heading>
            <ol className="grid gap-x-10 gap-y-7 sm:grid-cols-2 lg:grid-cols-3">
              {changesByDay(s.changes).map((day) => (
                <li key={day.date} className="space-y-2 border-t border-[#33445f] pt-3.5">
                  <h3 className="text-[1.0625rem] font-semibold">{formatDay(day.date)}</h3>
                  <ul className="space-y-2 text-[0.9375rem] text-muted-foreground">
                    {day.items.map((item) => (
                      <li key={item.text} className="flex items-baseline gap-2.5">
                        <HeatDot heat={item.kind === "plan" ? "planned" : "rated"} size={9} />
                        <span>{item.text}</span>
                      </li>
                    ))}
                  </ul>
                </li>
              ))}
            </ol>
          </section>
        )}

        <p className="text-sm text-muted-foreground">
          Snapshot {s.source_commit}, {formatDay(s.generated_at, true)}.{" "}
          <Link href="/portfolio" className="hover:text-foreground hover:underline">
            Back to Projects
          </Link>
        </p>
      </div>
    </div>
  );
}
