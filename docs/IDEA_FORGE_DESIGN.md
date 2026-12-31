# Design: Idea Forge — a live page for the Idea Scout agents

Status: **design approved** (2026-12-21; all open questions decided, see the end). **Implemented and live**: a weekly scheduled publish updates the snapshot. Spans two repositories: `3ef-studio/3ef-website` (public) and `3ef-studio/idea-scout` (private).

## Goal

A public page, `/portfolio/idea-forge`, linked from an Idea Scout entry on `/portfolio`, that shows:

1. **The agents** — what the Scout, Review and Refinement passes do, and the skills each uses.
2. **Health and performance** — whether the agents are running, staying in budget, and agreeing with the owner.
3. **Recent results and experiments** — the latest batch, planned ideas and where they stand, experiments and their conclusions.

The agents keep it current: no hand edit after each run.

## Constraints found in the two repos

| Constraint | Where | Consequence for the design |
| --- | --- | --- |
| Idea Scout is **private**; the website is **public** | GitHub | Publishing is a disclosure decision (decided: aggregates plus planned ideas' names and pitches). The owner's rating comments, friction-inbox notes, the weekly question and answer (budget figures), source URLs and unbuilt idea details are private by default. Only an allowlist is published. |
| "Public content is a deliberate, occasional, human-reviewed extraction … not an automatic pipeline" | `docs/CONTENT_MODEL.md` | Resolved by reviewing the **extractor** once instead of each output: a deterministic script with a field allowlist, reviewed by PR. No LLM writes public prose. Amendment decided and added to CONTENT_MODEL.md (Idea Forge is an operational dashboard, not Writing or Build Log). |
| "Touch only this repository. Never … push … anywhere else." | idea-scout `CLAUDE.md`, both scheduled task prompts | A narrow, named exception for one new pass, by owner-reviewed PR. The weekly run and review pass stay single-repo. |
| New route = MEDIUM; new external integration / Vercel settings = HIGH | website `CLAUDE.md` | Design avoids any new token, env var or Vercel change. The route itself needs a go-ahead. |
| DDE precedent: external pipeline output lives in `data/dde/`, read by `lib/newsletter/dde.ts` | website | Same pattern: `data/idea-forge/`, read by `lib/ideaForge.ts`. |
| Every push to website `main` deploys to production (Vercel) | website | A bad snapshot must fail the build, not render garbage. A failed Vercel build leaves the last good deployment live. |
| No CI, no tests in the website | website | Validation lives in the publisher (before push) and in the build (zod is already a dependency). |

## Options for moving data from Idea Scout to the website

| Option | For | Against |
| --- | --- | --- |
| A. New step at the end of `RUN.md` | One session; updates right after each run. | Breaks the weekly run's single-repo boundary. A website failure shares a session with the run. Misses the review, which lands ~2 h later. |
| **B. Separate scheduled "publish" pass after the review** | Mirrors the review-schedule decision (D): fresh session, contained failures, its own narrow permissions. Uses the existing Claude GitHub App: no new secret. Picks up the run *and* the review. | A third scheduled task. The path limit on what it pushes is *instructed*, not enforced (see Permissions). |
| C. GitHub Action in idea-scout pushes to the website on every push to `main` | Fully deterministic, no agent at all; updates within minutes. | Needs a long-lived fine-grained PAT or deploy key stored in idea-scout secrets: a new credential (HIGH). Not "updated by an agent". |
| D. Website fetches from the private repo at build or request time | No commits to the website. | GitHub token in Vercel env (HIGH); a GitHub outage breaks the page; private data reachable from the public deployment's runtime. |
| E. Publisher opens a PR on the website; owner merges | Keeps CONTENT_MODEL's per-item human review as written. | Not automatic: the page goes stale whenever the owner is busy. |

**Recommendation: B**, with the publisher as a deterministic script so the agent's job is mechanical: run, validate, copy, commit, push, verify. C is the natural upgrade if the agent step ever feels like overhead. E is the fallback if you decide each update should stay human-reviewed after all.

## Architecture

```
idea-scout (private)                          3ef-website (public)
────────────────────                          ────────────────────
data/history.json  ─┐
data/skill-stats   ─┤
data/reviews.json  ─┤   tools/publish.py      data/idea-forge/snapshot.json
data/lessons.json  ─┼─► (allowlist, stdlib) ─► (only file the pass writes)
data/refinements   ─┤        │                        │
data/health/<run>  ─┤        ▼                        ▼
.claude/skills/*   ─┤   validate + scan        lib/ideaForge.ts (zod schema)
experiments/*      ─┘                                 │
                                                      ▼
   "Idea Forge publish" scheduled task        app/portfolio/idea-forge/page.tsx
   Sun 21:17 CT (after the 19:47 review)      (server component, static)
```

### Idea Scout side (PR to idea-scout)

- **`tools/publish.py`** (stdlib only, like `review.py` and `learn.py`). Reads the data files and writes one JSON snapshot to stdout or `--out`. Every field is copied from an explicit allowlist; anything not listed is dropped. Computes derived numbers (averages, agreement series) so the website does no analysis.
- **`publish.py check`**: validates the snapshot against the schema, re-runs the `learn.py scan` secret check, and rejects URLs, `$` amounts, issue comment text and the owner's account name anywhere in the output.
- **`tests/test_publish.py`**: allowlist tests (a private field added to history.json never reaches the snapshot), plus schema and scan tests.
- **`PUBLISH.md`**: the pass's whole procedure, in the style of RUN.md and REVIEW.md.
- **`CLAUDE.md`**: one new section, "If you were started by the publish task", and an amended boundary: *the publish pass may write `data/idea-forge/` in `3ef-studio/3ef-website`, and nothing else outside this repository.*
- **`docs/publish-schedule.md`**: the design note and task prompt, like `docs/review-schedule.md`.

### The publish pass (PUBLISH.md, in outline)

1. Attach both repos (idea-scout read, 3ef-website push).
2. Run `python3 tools/publish.py --out <scratch>/snapshot.json`, then `publish.py check`. Stop on any failure.
3. If the snapshot is identical to the website's current file except for `generated_at`, stop: nothing to publish.
4. Copy to `data/idea-forge/snapshot.json`, commit only that path to website `main` (`Idea Forge: snapshot <run id>`), push. On rejection, pull and retry once.
5. **Check that it landed**: the commit is on `origin/main` and `git show --name-only` lists only `data/idea-forge/`.
6. Summary: delivered or not, and why. No issues or comments anywhere.

### Website side (PR to 3ef-website, MEDIUM: new route)

- `data/idea-forge/snapshot.json`: a hand-made seed first, then agent-owned. Treated like `data/dde/`: read-only pipeline output.
- `data/idea-forge/links.json` (added 2026-12-30): hand-edited, never touched by the publish pass. Maps an idea's name, exactly as shown, to its site's https URL. An idea with no entry shows no link; an invalid URL fails the build; a name matching no plan only warns.
- `lib/ideaForge.ts`: zod schema and loader. An invalid snapshot throws at build, so Vercel keeps the last good deployment.
- `app/portfolio/idea-forge/page.tsx`: static server component. Static prose (intro, how the loop works) lives in the page; everything numeric or per-run comes from the snapshot.
- `lib/portfolio.ts`: an optional `detailUrl` field (approved 2026-12-21) and an Idea Scout entry with `detailUrl: "/portfolio/idea-forge"`. `PortfolioClient.tsx` renders it as a same-tab link.
- Docs: `CONTENT_MODEL.md` amendment, `PROJECT_STATE.md` and `INTEGRATIONS.md` (new "Idea Scout snapshot" row), `CLAUDE.md` (agent-owned path; don't hand-edit).

## Page design

> **Redesigned 2026-12-27.** The layout below is the original. The page now runs: forge-photo hero; one dot per idea sent; planned ideas and experiments; the three agents (one logo eagle each); a ranked source table; agreement, budget and health; recent changes. The snapshot schema is unchanged. Layouts were checked against a simulated year of runs and a near-empty first week.

Single column, `max-w-5xl`, same card, accordion and badge primitives and hero style as `/portfolio`.

**Header**: "Idea Forge", a one-line description, a status pill (`Trial · week 4 of 8`), "Last updated <date> after run <id>". If `generated_at` is over 10 days old, an amber note says so: "The agents may be paused".

**1. The agents**
- A pipeline strip: Source skills → Generator → Evaluator → Weekly issue → Owner rating → Planner, with Review (2 h later) and Refinement (on demand) branching off. Static SVG or plain flex boxes.
- Three pass cards (Scout, Review, Refinement): what it does, when it runs, what it may write.
- A skill grid in three groups (Source 11, Review 4, Refinement 7). Each tile shows the name, the one-line description from its `SKILL.md` frontmatter, its search/fetch budget and, for source skills, runs, last run and average owner rating.

**2. Health and performance**
- KPI row: runs · ideas sent · rated · plans · Scout-vs-owner agreement (running).
- Calibration trend: a line of per-run agreement with the running total, one point per run.
- Source skill performance: a horizontal bar of average owner rating per skill, with n on each bar.
- Budget adherence for the latest run: searches and fetches used vs budget for each skill that ran.
- Review Agent: reviews, reviewer-vs-owner agreement, plan requests. Marked "reported only".
- Learning loop: lessons in use, proposed, retired, with targets.
- Health status: `OK` or `N warnings`, with sanitized warning text (no site names or issue numbers).

**3. Recent results and experiments**
- Latest batch: date, ideas sent, which skills fed them, the `domain-jump` domain, average Scout score.
- Planned ideas: name, one-line pitch, planned date, latest refinement recommendation (`go` / `no-go` / `experiment`) and open-question count.
- Experiments: id, title, status, dates and a one-sentence conclusion.
- Recent changes: rubric weight moves and lesson status changes, from `profile.md` Change log and `lessons.json` history, newest first.

The dataviz skill governs the charts when this is built. Charts are server-rendered SVG, with no new chart dependency.

## Snapshot schema (v1, sketch)

```json
{
  "schema": 1,
  "generated_at": "2026-12-21T03:17:00Z",
  "source_commit": "abc1234",
  "trial": { "phase": "Option A", "week": 4, "of": 8 },
  "passes": [
    { "id": "scout", "name": "Scout", "cadence": "Weekly, Sunday", "summary": "…" }
  ],
  "skills": [
    {
      "name": "friction-inbox", "group": "source", "description": "…",
      "budget": { "searches": 3, "fetches": 3 },
      "runs": 6, "last_run": "2026-W51", "avg_rating": 3.75, "rated": 8
    }
  ],
  "totals": { "runs": 10, "ideas_sent": 60, "rated": 54, "awaiting": 6, "plans": 8 },
  "calibration": [
    { "run": "2026-W51", "date": "2026-12-20", "run_rate": 1.0, "running": 0.87 }
  ],
  "latest_run": {
    "run": "2026-W51", "date": "2026-12-20", "ideas_sent": 6,
    "skills": [ { "name": "domain-jump", "searches": 5, "fetches": 6 } ],
    "domain": "youth sports league administration", "avg_overall": 61
  },
  "health": { "status": "warning", "warnings": ["revisit-rejected has not run in 10 runs; due next run"] },
  "review": { "reviews": 6, "owner_within1": 0.94, "scout_within1": 0.92, "plan_requests": 0 },
  "lessons": { "active": 5, "proposed": 2, "retired": 0 },
  "plans": [
    { "name": "Half-fix guard", "pitch": "…", "planned": "2026-11-30",
      "recommendation": "experiment", "open": 2 }
  ],
  "experiments": [
    { "id": "001", "title": "Independent Agent Assurance", "status": "completed",
      "ended": "2026-12-14", "conclusion": "…" }
  ],
  "changes": [ { "date": "2026-12-07", "kind": "weights", "text": "…" } ]
}
```

**Never published**: owner rating comments, rating history, `question` / `question_answer`, friction-inbox note text, signal titles and URLs, `closest_existing`, `reason_not`, `data_needs`, `score_reasons`, review comment bodies, issue numbers and links (the repo is private, so they would 404 anyway), plan file contents, evidence claims.

## Permissions and what is enforced

| Change | Who makes it | Enforced or instructed |
| --- | --- | --- |
| Claude GitHub App installed on `3ef-website`, account connected | Already true (this session can read both repos) | Enforced by GitHub: no app, no push. |
| New scheduled task "Idea Forge publish", Sun 21:17 America/Chicago, fresh session each time; prompt authorizes pushing **only `data/idea-forge/`** to website `main` | Owner creates it after the PRs merge | Instructed. The app token can write any path in the repo. |
| idea-scout `CLAUDE.md` boundary exception for the publish pass | PR to idea-scout | Instructed. |
| website `CLAUDE.md`: `data/idea-forge/` is agent-owned | PR to website | Instructed. |
| Snapshot schema validation | `publish.py check` before push; zod at build | Enforced at build: an invalid file fails the deploy and the last good one stays live. |
| Path check after push (`git show --name-only`) | The publish pass | Reported: it detects a stray file after the fact; it doesn't prevent one. |
| Weekly run and review tasks | Unchanged | They keep their single-repo prompts. |

**To make the path limit enforced**, the options are (not proposed now): a GitHub ruleset limiting who can push which paths (availability depends on plan and repo visibility — needs checking), or Option C with a deploy key scoped to a dedicated data repo the website reads at build.

No Vercel, env var, database or Resend changes. Each publish triggers one production deploy per week.

## Rollout

1. **Decide** the open questions below.
2. **Website PR** (MEDIUM): page, loader, schema, a hand-made seed snapshot from current data, portfolio link, docs. Review it on the Vercel preview.
3. **idea-scout PR**: `publish.py`, tests, `PUBLISH.md`, CLAUDE.md exception, schedule note. Run `publish.py` by hand and diff its output against the seed.
4. **Manual publish** once from an interactive session, following PUBLISH.md, with you watching.
5. **Create the scheduled task**. Check the first two Sunday publishes.
6. At the week-8 trial decision, decide whether the page continues, freezes as a retrospective (like DDE) or is removed.

## Decisions (were open questions)

1. ~~**Disclosure level.**~~ **Decided 2026-12-21: (b).** Aggregates and agent roster, plus names and one-line pitches of *planned* ideas. Ideas that were only sent or rated are counted, never named.
2. ~~**CONTENT_MODEL.**~~ **Decided 2026-12-21: amend.** Idea Forge is an agent-updated operational page, a named exception to "no automatic pipeline"; the extractor is reviewed once by PR, and updates publish without per-update review. Option E is not used. Amendment added to `docs/CONTENT_MODEL.md` ("Exception: Idea Forge").
3. ~~**Route.**~~ **Decided 2026-12-21: `/portfolio/idea-forge`**, the site's first per-project page.
   **Link: decided 2026-12-21: add an optional `detailUrl`** to `PortfolioSection`, rendered as a same-tab "See the agents live →" link (`liveUrl` stays for external sites). Existing entries are unaffected.
4. ~~**Cadence.**~~ **Decided 2026-12-21: weekly only**, Sundays after the review task. Refinement results appear in the next Sunday's publish. No hand-fired publishes after refinement passes.
5. ~~**Project name.**~~ **Decided 2026-12-21: "Idea Forge"** is the public name. The repo and agents stay "Idea Scout"; the page header says it is run by the Idea Scout agents, and the portfolio entry is titled "Idea Forge".
