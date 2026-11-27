# Design: Homepage "Latest on X" Pane + Admin Page

**Status:** Proposed — designed, not implemented. Nothing described here exists in code yet.
**Risk tier (per `CLAUDE.md`):** **HIGH** — adds Neon tables (schema change) and the site's first authenticated surface. Also MEDIUM for new routes and a homepage layout change. Requires explicit approval before implementation.
**Last updated:** 2026-11-27

## Goal

Show the most recent post from the 3EF X account (`@3EF_Studio`) on the homepage, including its image when the post has one — updated through a password-protected admin page, with no repo access, no X API cost, and no redeploy.

3EF is the proving ground: the same design is intended to be reused on the 531 Workshop site, whose owners need to update the pane themselves without repo access.

## Decision history

| Option | Outcome | Why |
|---|---|---|
| **X API v2 (server-side fetch)** | Rejected | Pay-per-use only (no free read tier). ~$0.005 per post returned, min 5 posts per timeline request ⇒ ~$0.75–$18/month depending on refresh interval. Small, but not worth it for low-activity accounts, plus a developer account and a secret to manage. Figures from third-party pricing guides (Oct 2026) — re-verify if revisited. |
| **Official X embed (`widgets.js`, profile timeline)** | Rejected | Widely reported in 2026 to render blank or as a bare "Tweets by…" link (rate-limited syndication endpoint, open render bug on publish.x.com); start.me dropped its X widget in June 2026 for this reason. Also loads X's third-party tracking JS. |
| **Hand-maintained JSON in the repo** | Superseded | Free and simple, but every update requires repo write access and a redeploy — fails the "update without repo access" requirement. |
| **Scraping X (by the site, or by Claude browsing X)** | Rejected as a mechanism | X's Terms of Service prohibit scraping without consent; logged-out page content is unstable and actively bot-blocked; a Claude session isn't an unattended background process. Acceptable only as an optional, human-initiated assist (see "Optional: Claude as an assistant"). |
| **Admin page + Neon, with oEmbed auto-fill** | **Chosen** | Free, self-service, uses existing infrastructure (Neon, `zod`, `@neondatabase/serverless`), updates appear immediately. |

## Update workflow (after posting on X)

1. Post on X.
2. Open `/admin/x` and sign in (session lasts ~30 days per device).
3. Paste the post link and click **Fetch** — text and date auto-fill via oEmbed.
4. If the post has an image: save it from X, upload it, and enter a one-line image description (alt text).
5. Check the live preview, click **Save and publish**. The homepage updates immediately.

## Admin page (`/admin/x`)

```
 Latest X post                                         [Sign out]
┌───────────────────────────────────────────────────────────────┐
│ Post link   [ https://x.com/3EF_Studio/status/1846…   ] [Fetch]│
│ Text        [ auto-filled, editable                           ]│
│             [                                                 ]│
│ Date        [ 2026-11-27 ]                                     │
│ Image       [ Choose file ]  (jpg/png/webp, ≤ 2 MB)            │
│             [thumbnail]  [Remove image]                        │
│ Image description [ required if an image is set            ]  │
│ Show on homepage  [x]                                          │
│                                                                │
│ Preview ───────────────────────────────────────────────────── │
│  (rendered with the same component as the homepage card)      │
│                                                                │
│                                         [ Save and publish ]  │
└───────────────────────────────────────────────────────────────┘
```

### oEmbed auto-fill

- Endpoint: `GET https://publish.twitter.com/oembed?url=<post-url>&omit_script=true` — free, no API key.
- **Verified 2026-11-27 from a cloud session:** returns JSON with `author_name`, `author_url`, and `html` (a `<blockquote>` containing the post text and a day-level date). It **301-redirects to `publish.x.com`**, so the fetch must follow redirects.
- Parse the text and date out of the returned `html` server-side; never render that HTML directly.
- Does **not** return images — hence the manual upload.
- The date is day-granular only, so the Date field stays editable.
- It's an unofficial-in-practice, unauthenticated endpoint X could change or restrict at any time. If it fails, the fields simply stay empty for manual entry — the feature never depends on it.

## Persistence: Neon

No migration files exist in this repo; the SQL below would be run manually against Neon and then documented in `docs/INTEGRATIONS.md` → "Database tables in use".

### `app.x_latest_post` — single-row table (each save upserts row `id = 1`)

```sql
create table app.x_latest_post (
  id          smallint primary key default 1 check (id = 1),
  url         text not null,
  text        text not null,
  posted_at   timestamptz not null,
  image_bytes bytea,          -- null when the post has no image
  image_mime  text,           -- image/jpeg | image/png | image/webp
  image_alt   text,           -- required when image_bytes is not null (enforced in app)
  show        boolean not null default true,
  updated_at  timestamptz not null default now()
);
```

- **Images in Postgres (`bytea`)** are fine at this scale: one image, capped at ~2 MB, overwritten on each new upload. Keeps a single persistence layer; no Vercel Blob or other storage service.
- History is intentionally not kept. If wanted later, drop the single-row constraint and add an `is_current` flag.

### `app.admin_login_attempts` — login rate limiting

```sql
create table app.admin_login_attempts (
  ip           text not null,
  attempted_at timestamptz not null default now()
);
create index on app.admin_login_attempts (ip, attempted_at);
```

- Before checking a password, count failures for the IP in the last 15 minutes; refuse (generic error) at ≥ 5. Successful login clears that IP's rows; old rows are pruned opportunistically on each attempt.
- Serverless instances don't share memory, so an in-memory limiter wouldn't work on Vercel — this follows the same "enforce it in Neon" approach as the subscribe cooldown in `app/api/subscribe/route.ts`.

## Serving the image

- Route `app/x/image/route.ts` reads `image_bytes`/`image_mime` and returns them with `Cache-Control: public, max-age=31536000, immutable`.
- The homepage references it as `/x/image?v=<updated_at epoch>`; the version param changes on every save, so caches never serve a stale image.
- Rendered through `next/image` (local route → resizing/format optimization still applies). Returns 404 when no image is set.

## Caching and immediate updates

- The homepage reads the row through a cached query tagged `x-latest`, so normal visits don't hit Neon.
- The save server action invalidates that tag so the update shows immediately. In Next 16 the server-action-appropriate API is believed to be `updateTag` (vs. `revalidateTag` with a cache profile) — **confirm against the installed Next version at build time.**
- The homepage otherwise stays static/cached.

## Authentication & security

The site has no user accounts or auth system (see `docs/INTEGRATIONS.md` — NextAuth was never implemented). A single shared password is sufficient for one admin.

- **Env vars (Vercel):** `ADMIN_PASSWORD` (long random string, ≥ 20 chars) and `ADMIN_SESSION_SECRET` (signing key). Add names only to `.env.example`.
- **Login:** constant-time password comparison; on success, set a signed (HMAC with `ADMIN_SESSION_SECRET`) session cookie — `httpOnly`, `Secure`, `SameSite=Strict`, ~30-day expiry. Rotating `ADMIN_SESSION_SECRET` signs everyone out.
- **All writes are server actions** that verify the session cookie first; `SameSite=Strict` plus Next's server-action origin checks cover CSRF.
- **Discoverability:** `/admin/*` gets `robots: noindex`, is excluded from `app/sitemap.xml`, disallowed in `robots.txt`, and not linked from the site.
- **Upload validation (server-side):** MIME sniffed from file bytes, not just the extension; jpg/png/webp only; ≤ 2 MB.
- **Input validation (`zod`):** URL must match `https://(x|twitter).com/<handle>/status/<digits>`; text length-capped; date must parse; alt required when an image is present.
- **Rendering:** post text is rendered as plain text (line breaks preserved, URLs linkified by code) — never as HTML.
- **Failure behavior:** if Neon is unreachable or the row is missing/invalid, the homepage omits the pane (or shows a plain "Follow @3EF_Studio on X →" link) and the rest of the page renders normally. A failed save shows the error and leaves the previous post live.

## Homepage layout

New section placed **between "Latest posts" and "Get Updates"** in `app/page.tsx`, using the existing card style (`rounded-2xl bg-card shadow-soft`) and `mx-auto max-w-5xl px-6` container.

Desktop, with image:

```
 Latest on X                                        Follow @3EF_Studio →
┌──────────────────────────────────────────────────────────────────────┐
│ [logo] 3EF Studio  @3EF_Studio · Nov 27, 2026  │ ┌──────────────────┐ │
│                                                │ │                  │ │
│ Shipped the first pass of the WUA findings     │ │      image       │ │
│ report today.                                  │ │      (16:9)      │ │
│                                                │ │                  │ │
│ Write-up on the blog soon.                     │ └──────────────────┘ │
│                                                │                      │
│ View on X →                                    │                      │
└──────────────────────────────────────────────────────────────────────┘
        text column, about 3/5                     image column, about 2/5
```

Mobile, or a post without an image:

```
┌──────────────────────────────┐
│ ┌──────────────────────────┐ │   ← image on top (only if there is one)
│ │       image (16:9)       │ │
│ └──────────────────────────┘ │
│ [logo] 3EF Studio · Nov 27   │
│ Shipped the first pass of…   │
│ View on X →                  │
└──────────────────────────────┘
```

- Image in a fixed **16:9 frame with `object-cover`** (matches X's in-timeline crop; no layout shift, no stored dimensions needed).
- Image and "View on X →" open the post in a new tab (`target="_blank" rel="noopener noreferrer"`).
- Text clamps at ~6 lines desktop / ~8 mobile.
- Avatar is the existing logo in `public/logo/` — nothing loaded from X.
- `show = false` → section not rendered.
- No engagement metrics (they'd be stale immediately).

## Files (when implemented)

| File | Change |
|---|---|
| `app/admin/x/page.tsx` | New — admin form + live preview (session-gated) |
| `app/admin/x/login/page.tsx` | New — password form |
| `app/admin/x/actions.ts` | New — server actions: login, logout, oEmbed fetch, save, remove image |
| `app/admin/layout.tsx` | New — `noindex` metadata for everything under `/admin` |
| `app/x/image/route.ts` | New — serves the stored image |
| `lib/admin-session.ts` | New — sign/verify session cookie, rate-limit check |
| `lib/x-latest.ts` | New — cached read, upsert, `zod` schema, oEmbed parsing |
| `components/LatestXPost.tsx` | New — card used on the homepage and in the admin preview |
| `app/page.tsx` | Add the section |
| `app/robots.txt` | Disallow `/admin` |
| `.env.example` | Add `ADMIN_PASSWORD`, `ADMIN_SESSION_SECRET` (names only) |
| `docs/INTEGRATIONS.md` | Document both new tables; note oEmbed as an optional, keyless external call |
| `docs/PROJECT_STATE.md`, `README.md` | Document the pane, the admin page, and the update workflow |

No new npm dependencies (`@neondatabase/serverless` and `zod` are already installed). `app/sitemap.xml` stays unchanged (admin is excluded by omission).

## Optional: Claude as an assistant (not a dependency)

With Claude in Chrome or the Claude desktop app's built-in browser, running on the owner's own computer and logged into their own X account, the owner can ask Claude to open their profile, grab the latest post's link and image, and fill in the admin form. This is a human-initiated helper for the owner's own account, not the site scraping X. Given oEmbed already auto-fills text from the link, the time saved is small; treat it as a convenience only.

## Reuse for 531 Workshop

Same design, provided that site is also Next.js on Vercel with a Postgres database. If it has no database, swap the Neon tables for Vercel Blob (one JSON object + one image) and keep everything else. Confirm the stack and whether one shared password is acceptable for its owners.

## Out of scope for v1

- **Multi-image posts** (X allows up to 4) — first image only; optional small "+N on X" badge.
- **Video/GIF posts** — upload a still frame; play-icon overlay could come later.
- **Multiple admin users / per-user accounts.**
- **Post history.**

## Open decisions (resolve before building)

1. **Placement** — between "Latest posts" and "Get Updates" (recommended) or elsewhere?
2. **Image crop** — fixed 16:9 `object-cover` (recommended) vs. natural aspect ratio (would add `image_width`/`image_height` columns)?
3. **Empty/hidden state** — omit the section entirely, or show a "Follow @3EF_Studio on X →" link?
4. **Positioning** — confirm a social-feed element on the homepage fits the "personal project laboratory" framing in `docs/SITE_STRATEGY.md`.
5. **Approval of the HIGH-risk pieces** — creating the two Neon tables and adding the site's first authenticated route.
