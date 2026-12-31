# Content Model

This document owns **how public content should be organized** — information architecture, project presentation depth, and the Writing/Build Log distinction. For *why* the site exists and how projects are chosen, see `docs/SITE_STRATEGY.md`. For current implementation status (what's actually built vs. this target model), see `docs/PROJECT_STATE.md`.

## Top-level information architecture

Intended top-level public model:

- **Home**
- **Projects**
- **Writing**
- **Build Log**
- **Lessons**
- **About** *(linked from the footer)*

| Section | Purpose | Content type | Update frequency |
|---|---|---|---|
| Home | Front door — states the purpose, surfaces current/flagship highlights, routes elsewhere | Sparse, curated | Rare |
| Projects | The durable, current state of the body of work | Structured (status, problem, stack, learnings) | Event-driven — when a project's status or learnings change |
| Writing | Reflection and deep dives | Long-form, dated, immutable once published | Irregular, no cadence |
| Build Log | Terse chronological record of merged work | Short, dated entries | Weekly when there is something to say |
| Lessons | What changed in how the work is done, and which project taught it | Short, evergreen | Rare |
| About | Why the lab exists and how the work is approached | Static prose | Rare |

### Distinguishing the content sections

- **Projects** = what the project *is* / its current durable state (evergreen, edited in place)
- **Writing** = what has been learned or understood deeply enough to explain (dated, immutable, may reference a project)
- **Build Log** = what happened, briefly and chronologically (terse; may later be referenced by a Writing piece or a Projects update, but is neither)
- **Lessons** = a change in how the work is done, in three sentences. No change, no lesson
- **About** = why the lab exists and how the work is approached generally — never project-specific

If a piece of content doesn't clearly land in exactly one of these, that's a signal it's being force-fit.

The `/blog` route may remain `/blog` at the URL level; the public-facing nav label is **Writing**.

## Project depth/tier model

The canonical project data source remains a single structure (currently `lib/portfolio.ts`) — this model does not introduce a second content source. It describes the *range* of presentation depth that source should be able to express, not a schema change (schema changes are a separate, explicitly-approved implementation step).

| Tier | Examples | Depth |
|---|---|---|
| **Flagship** | Cosmo, Story Forge, VeilMark (pending its own archaeology) | Full: problem, status, architecture, notable decisions, learnings, related writing/log entries, screenshots/diagrams |
| **Substantial experiment** | devkit / WUA / agentic work | Moderate |
| **Client / case study** | 531 Workshop | Moderate, emphasizing delivery/outcomes over novelty |
| **Small tool / experiment** | csvmend, pc-diagnostic, Prospect Finder | Compact |
| **Historical / parked** | DDE | Short retrospective framing, explicit parked status |

Tier indicates warranted presentation depth, not project quality or importance. A small parked tool is not a lesser project — it's a project that warrants a shorter writeup.

Every project has a page at `/portfolio/[id]`, built from the same data. Its depth follows from how much there is to say: sections with no content are skipped. `/portfolio` shows three sizes, set by `placement`: `main` (large cards), `earlier` (small cards) and `bench` (rows).

## Writing strategy

Public label: **Writing**.

Writing is selective and may include:
- technical deep dives
- architecture case studies
- retrospectives
- experiment write-ups
- AI-assisted development lessons
- meaningful negative results

No publishing cadence is required or implied. Substantive engineering work may generate a Writing piece when there is something genuinely worth capturing — this is a byproduct of doing the work, not an obligation attached to it.

## Build log

Live at `/build-log` since the 2026-12-31 redesign. A lightweight, weekly record of merged work.

- **Entries** are in `data/build-log.json`, grouped by the Monday that starts the week. Each has a project, a plain-language title, one or two sentences, a reference (a pull request or commit count) and an optional `learned` line.
- **Commit counts** are in `data/activity.json`, per project by month and per week overall. `through` says which day they run to. Update both sets together.
- **Write for someone who doesn't know the project.** Say what changed and why it matters. Skip routine maintenance.
- **The owner reviews every entry.** Nothing from a private repository appears without approval. Leave out names, security findings and usage figures.
- `lib/activity.ts` checks both files, so a bad edit fails the build instead of reaching the site.

## Relationship between internal engineering work and public content (conceptual)

Internal engineering artifacts (READMEs, architecture notes, ADRs, `PROJECT_STATE.md`, mission/session reports) are the byproduct of doing the work. Public content is a deliberate, occasional, human-reviewed extraction from that byproduct — not an automatic pipeline.

Conceptually:

```
project work
  → internal documentation
  → (human judgment: is anything here worth surfacing? — usually not)
  → occasionally: a Projects entry update, a Build Log entry, or a Writing piece
```

No internal report is ever published as-is, and no mission or session is expected to produce public content by default. This document does not specify implementation details for that workflow (drafting tools, triggers, storage) beyond this conceptual shape — those are decisions for whenever Build Log or a similar mechanism is actually implemented.

### Exception: Idea Forge (approved 2026-12-21; live, published weekly)

The Idea Forge page (`/portfolio/idea-forge`, design in `docs/IDEA_FORGE_DESIGN.md`) is the one named exception to the rule above. It is an **operational status page** for the Idea Scout agents, not Writing, not Build Log and not a Projects entry, and it is updated automatically by an agent after each weekly run.

Human review applies to the **extractor**, not to each update:

- The page renders only a snapshot file (`data/idea-forge/snapshot.json`) produced by a deterministic script in the Idea Scout repository, which copies an explicit allowlist of fields. No LLM writes the page's public text; prose on the page is hand-written in the page itself.
- Changes to the allowlist, the snapshot schema or the page go through a pull request the owner reviews. Snapshot updates within that reviewed shape publish without per-update review.
- Disclosure is limited to aggregates, the agent roster, and the names and one-line pitches of planned ideas. An idea may also link to its own public site, from the hand-edited `data/idea-forge/links.json`. Owner comments, inbox notes, budget figures, source links and unplanned ideas are never published.

This exception does not extend to any other automated surface. Build Log, Writing and Projects entries remain human-reviewed extractions as described above.
