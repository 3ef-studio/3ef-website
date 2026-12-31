# Project State

A living snapshot of what this repository actually is right now. Update this file when the site's purpose, canonical surfaces, or major system status changes — the goal is that a future session (human or Claude) can read this one file instead of re-deriving the whole picture from git history and source code.

This is a snapshot, not a roadmap. It does not list planned work.

## Current purpose

3EF (Three Eagles Forge) is a **personal project laboratory and engineering learning portfolio** — not a consulting business or storefront. The site exists to publish things built, problems investigated, technical experiments, architecture/implementation lessons, and project retrospectives. Business viability may be discussed as content where relevant, but lead generation and productized services are not the site's purpose.

This is a change from the site's original framing (Oct 2025 – early 2026), which positioned it as "3EF Studio," a consulting/services business for small-business website audits and upgrades. That framing was deliberately retired; see `docs/history/` for the earlier phase and Mission 1/2 archaeology for how the transition was identified.

The durable strategy behind that purpose — audiences, project-selection philosophy, lifecycle, and learning-objective framework — is now codified in `docs/SITE_STRATEGY.md`. How that strategy translates into site structure — information architecture, project presentation depth, Writing, and the Build Log — is codified in `docs/CONTENT_MODEL.md`. This file does not repeat that content; it only tracks what has actually been *implemented* against it.

## Canonical public surfaces

| Route | Role |
|---|---|
| `/` | Home — commit activity, latest build log entries, project questions, newest project, latest posts |
| `/build-log` | Weekly record of merged work, with a project filter |
| `/lessons` | Lessons that changed how the work is done, and the question behind each project |
| `/about` | What the lab is and how it works |
| `/blog`, `/blog/[slug]` | Writing — the canonical content/publishing surface. Route stays `/blog`; public nav label is "Writing" (changed in Mission 4A). |
| `/portfolio` | Canonical project showcase: cards for current and earlier work, rows for small tools. Old anchors (`/portfolio#veilmark`) still work. |
| `/portfolio/[id]` | One page per project except Idea Forge |
| `/portfolio/idea-forge` | Idea Forge: live status page for the Idea Scout agents, rendered from an agent-written snapshot. |
| `/newsletter/domains`, `/domains/[slug]`, `/domains/archive` | DDE weekly newsletter (parked project — see below) |
| `/newsletter/confirm*` | Double opt-in email verification flow |

Everything else that previously existed (`/consulting`, `/products`, `/projects`, `/labs`, `/sandbox/product-test`) was retired in Mission 2 as historical residue from the earlier consulting-business phase or as a superseded/duplicate content model. See `git log` for recovery if ever needed.

## Canonical content model

- **Writing** lives in `content/blog/*.mdx`, rendered through `lib/posts.ts` + `lib/markdown.ts` (gray-matter frontmatter, remark/rehype to HTML). This is the only active content pipeline.
- **Projects** are represented in exactly one place: the hand-authored `lib/portfolio.ts` array, rendered by `/portfolio` and `/portfolio/[id]`. This is canonical.
- **Build log** entries (`data/build-log.json`) and commit counts (`data/activity.json`) are plain data files checked at build time by `lib/activity.ts`. Both are edited by hand today.
- **Lessons** live in `lib/lessons.ts`.
- There is **no longer a second project/product data model.** `data/products.json`, `data/projects.json`, and their supporting `lib`/`types`/component files were removed in Mission 2 — they duplicated `/portfolio` with different shapes and had drifted out of sync with it.
- Presentation depth (`docs/CONTENT_MODEL.md`) is implemented by the `placement` field in `lib/portfolio.ts` (`main`, `earlier`, `bench`). Every project gets a page; sections with no content are skipped.

## DDE (Domain Discovery Engine) status: **PARKED / HISTORICAL**

DDE was the most actively developed feature in this repo's recent history (weekly automated runs from Nov 2025 through Feb 2026), but it is **not a current strategic focus**. As of this mission:

- The newsletter routes, subscription flow, and all historical run data under `data/dde/` are preserved as-is.
- No further investment, extension, or "improvement" of the DDE workflow should happen without an explicit decision to un-park it.
- The DDE generation/scoring pipeline itself lives in a separate, external repository; this site only renders and emails artifacts that pipeline produces.
- The home page no longer lists DDE as active work. It appears under earlier projects on `/portfolio`, marked parked, and `/blog` has one line pointing to past issues.
- How (or whether) DDE should be presented publicly beyond the above is deferred to a future site positioning/IA mission.

## Active integrations (see `docs/INTEGRATIONS.md` for full detail)

- Neon Postgres (subscriptions, verification tokens)
- Resend (verification + DDE digest emails)

Plausible Analytics was removed (deliberately, no replacement implemented) — see `docs/INTEGRATIONS.md`'s Removed section. The site currently has no analytics/tracking of any kind.

## Idea Forge status: **LIVE, PUBLISHED WEEKLY**

- `/portfolio/idea-forge` renders `data/idea-forge/snapshot.json` through `lib/ideaForge.ts` (zod schema; an invalid file fails the build so the last good deployment stays live). The page re-renders daily (`revalidate`) so its staleness note works between publishes.
- Every number, name, dot, bar and chart on the page is computed from the snapshot, as is the visual on its `/portfolio` entry (`components/idea-forge/PortfolioVisual.tsx`). A weekly publish needs no code or image change. Hand-written prose must stay true for any snapshot. The three eagles (`Eagles.tsx`) are traced from the studio logo, one per agent.
- Any planned idea can link to its own site: add its name and URL to the hand-edited `data/idea-forge/links.json`. No entry, no link.
- `lib/portfolio.ts` gained an optional `detailUrl` / `detailLabel` (internal, same-tab link); the new "Idea Forge" entry uses it.
- It is the one named exception to the "no automatic pipeline" rule in `docs/CONTENT_MODEL.md`.
- A weekly scheduled publish updates the snapshot. The file is live, agent-owned data: don't hand-edit it or replace it with a seed. Design and decisions: `docs/IDEA_FORGE_DESIGN.md`.
- The page and `/portfolio` are both listed in `app/sitemap.xml`.

## Known parked / historical functionality

- **DDE newsletter** — parked, see above. Preserved, not extended.
- **Home page signup form** — removed until people can unsubscribe. `components/NewsletterForm.tsx` and `/api/subscribe` are unchanged, and the DDE pages still use their own form.
- **"Forge in Motion" feed** — removed, with `/api/forge`, `data/backlog.json`, `data/recent_commits.json` and `scripts/build_recent_commits.sh`. The build log replaces it.

## Known technical gaps

- No automated tests of any kind, and no `typecheck` script (only `pnpm lint` and `pnpm build`, which runs `tsc` implicitly).
- No CI (no `.github/workflows`).
- No database migration files — the three Postgres tables this app has used are documented only via inline SQL (see `docs/INTEGRATIONS.md`).
- No deployment/infra config in-repo (no `vercel.json`); Vercel project settings, env vars, and DNS are managed outside this repository and were not inspected.
- Next.js is on 16.5.3 (React 19.2.9), upgraded 2026-12-29; all known Next.js advisories are closed. Seven moderate advisories remain in transitive dependencies, none applicable to the deployed site. See `docs/SECURITY_ADVISORIES.md`.
- `config/context.yml` documents design tokens by hand with no generation link to `tailwind.config.cjs`/`globals.css` — the two must be kept in sync manually.

## Design

The 2026-12-31 redesign gave the site a paper theme led by the logo's three eagles: navy, teal, orange and cream, with Saira headings and Public Sans text. Idea Forge and the domain newsletter keep the original dark theme through `components/DarkSurface.tsx`; their pages were not changed. Fonts are self-hosted in `app/fonts/`. The site header and footer are shared by every page.

On phones, long sections start closed and open with a tap (`components/Collapse.tsx`). On project pages, `OPEN_ON_PHONES` in `app/portfolio/[id]/page.tsx` lists the ones that start open. The content is always in the HTML, wider screens show everything, and a link to a closed section opens it.

Screenshots of Cosmo, Home Advisor and Story Forge (`public/images/projects/`) were taken from the real apps with made-up data. Keep it that way: never use real names, budgets or usage figures.

## Current project phase

**Redesigned (2026-12-31).** Every current project has a page, and the build log and lessons are live. Not built: an agent that drafts build log entries and refreshes commit counts. That is a separate, unapproved piece of work.
