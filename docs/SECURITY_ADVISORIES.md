# Dependency Security Advisories

A living record of known dependency/framework advisories against this repo, whether each one actually applies to how the site is built and deployed, and what was done about it. Re-run `pnpm audit` and update this file when dependencies change.

**Last reviewed:** 2026-12-29 (`pnpm audit`, plus the Next.js 16.5.2 release notes).

## Deployment facts the assessment relies on

These were checked in code; hosting facts are taken from `README.md` / `docs/PROJECT_STATE.md` (Vercel settings live outside the repo and were not inspected).

- Hosted on **Vercel** (Linux, managed routing, Vercel's own image optimization service, host header pinned by the platform). Not Windows, not self-hosted, no custom server.
- **App Router only.** No `middleware.ts` / `proxy.ts`, no `rewrites`/`redirects`, no `i18n`, empty `next.config.ts`.
- **No Server Actions / Server Functions** (`"use server"` appears nowhere), no `use cache`, no Cache Components / PPR.
- `next/image` is used with **local, author-controlled images only** (jpg/png under `public/`); no `remotePatterns`, no AVIF sources, default formats.
- Server-side `fetch` (Resend in `lib/email/verify.ts`, Neon HTTP driver) is uncached (Next 16 default `no-store`; nothing opts into caching).
- Blog markdown/frontmatter (`gray-matter` → `js-yaml`, `unified`/`mdast-util-to-hast`) is parsed at build time from repo content, not user input.

## Remediated (2026-09-25)

Patch-level / in-range updates only — no major or minor framework upgrades.

| Change | Advisories closed |
|---|---|
| `next` 16.0.7 → **16.0.11** (latest 16.0.x) | GHSA-mwv6-3258-q52c (RSC DoS, high), GHSA-h25m-26qc-wcjf (RSC deserialization DoS, high), GHSA-w37m-7fhw-fmv9 (Server Actions source exposure, moderate) — the React2Shell follow-up fixes; applicable to any App Router app |
| `postcss` (devDep) 8.5.6 → 8.5.28 | Clears the devDependency instance of GHSA-6g55-p6wh-862q, GHSA-r28c-9q8g-f849, GHSA-qx2v-qp2m-jg93, GHSA-fxqj-rqcc-2cmp (build-time only; site CSS is trusted). The copy pinned inside `next` remains — see below |
| In-range lockfile refresh of transitive deps: `mdast-util-to-hast` 13.2.1, `js-yaml` 3.15.2 / 4.3.2, `brace-expansion`, `minimatch`, `picomatch`, `glob`, `flatted`, `ajv`, `nanoid`, `browserslist`, `@babel/core`, `baseline-browser-mapping`, `@humanfs/node`, `postcss-selector-parser` | 46 advisories (ReDoS/DoS/prototype-pollution classes). All in build tooling (eslint, tailwind, babel) or build-time content parsing of trusted repo files — low real-world applicability, fixed because the update was free |

Audit went from 88 findings (2 critical / 48 high) to 39, all of which are listed below.

## Remediated (2026-12-04)

| Change | Advisories closed |
|---|---|
| `next` 16.0.11 → **16.4.6**, `eslint-config-next` 16.0.0 → 16.4.6 (minor framework upgrade, explicitly approved) | All 32 `next` advisories listed in the 2026-09-25 review, including both criticals (GHSA-2xp9-vwfh-vxw4 image-optimizer RCE, GHSA-p293-qw3h-jr36 Windows RCE) and the RSC DoS pair (GHSA-q4gf-8mx6-v5v3, GHSA-8h8q-6873-q5fj). Also brings in newer `sharp`, which clears the libvips/libheif advisories GHSA-f88m-g3jw-g9cj and GHSA-rgj7-g3m4-5g8c |
| `react` / `react-dom` 19.2.1 → 19.2.9 (patch) | Keeps React on the 19.2 line; picks up upstream fixes |
| `zod` 4.1.12 → 4.6.7 (in-range; used only by `/api/subscribe` input validation) | GHSA-mrhx-c7xc-m3w5 (high) |
| Transitive lockfile refresh: `cross-spawn` 7.0.6 → 7.1.2, `source-map-js` 1.2.1 → 1.3.0, `postcss-selector-parser` (under `postcss-nested`) → 6.1.x | GHSA-ghv9-86vm-4v8m (critical), GHSA-m6qr-m48x-3xhh (high), GHSA-68fv-2mgg-jv7q (high). All in build tooling |

16.4.6 was chosen over the then-two-day-old 16.5.0: it is past every fix threshold and had been out for a month. Validation: `pnpm build` (TypeScript included) and `pnpm lint` clean; `pnpm start` smoke check returned 200 for every static, blog, DDE archive, feed, sitemap, `/api/forge` and `/_next/image` route and 404 for an unknown path. The subscribe/confirm/send flows (live Postgres + Resend) were not exercised.

Audit went from 61 findings (5 critical / 22 high) on the actually-installed tree to 5 moderate. (The local `node_modules` was found to be stale at `next` 16.0.7 before this upgrade, which is why it differs from the 39 recorded below for the lockfile.)

## Remediated (2026-12-29)

| Change | Advisories closed |
|---|---|
| `next` and `eslint-config-next` 16.4.6 → **16.5.3** (minor framework upgrade, explicitly approved) | The eight advisories listed in the 16.5.2 security release, below. 16.5.3 adds bug fixes only |

| Advisory | Severity | Relevance to this site before the upgrade |
|---|---|---|
| GHSA-4f2j-f7g9-g3gf — platform credential disclosure via Server Action redirects | high | Not applicable: no Server Actions |
| GHSA-rq6j-fh97-5944 — unsafe `distDir` exposes build artifacts | high | Not applicable: `distDir` is not set |
| GHSA-88fg-wmqf-r2vf — DoS in automatic HEAD handling of streaming Route Handlers | high | Not applicable: no streaming Route Handlers |
| GHSA-8887-pcm3-cj28 — image optimization DoS via TIFF | high | Unlikely: no TIFF files in `public/` and no remote images |
| GHSA-7v27-pfr2-q832 — image optimization DoS, self-hosted | high | Not applicable: hosted on Vercel |
| GHSA-v7pf-f7p7-pj9g — XSS via cross-origin link prefetch | moderate | Unlikely: links come from repo content, not user input |
| GHSA-v3w4-h9c5-whmh — middleware authorization bypass | moderate | Not applicable: no `middleware.ts` / `proxy.ts` |
| GHSA-ccxq-p9j9-rxm5 — Turbopack font fetching trusts compromised CAs | moderate | Feature in use at build time (`next/font/google` in `app/layout.tsx`); needs a compromised certificate authority |

Only GHSA-4f2j-f7g9-g3gf was read in full. The other seven were assessed from their titles in the release notes.

`pnpm audit` did not report any of these eight against 16.4.6 on 2026-12-29, so a clean audit is not proof that `next` is current. Check the Next.js release notes too.

Validation: `pnpm build` (TypeScript included) and `pnpm lint` clean, using placeholder database and email settings; `pnpm start` smoke check returned 200 for the static, blog, DDE archive, feed, sitemap, `/api/forge` and `/_next/image` routes and 404 for an unknown path; the main pages loaded in Chromium with no console errors. The subscribe/confirm/send flows (live Postgres + Resend) were not exercised.

Audit reports 7 moderate findings, the same before and after this upgrade. Two are new since 2026-12-04 and are included below.

## Remaining findings (all moderate, none applicable)

| Package | Via | Advisories | Assessment |
|---|---|---|---|
| `uuid` 10.0.0 | `resend` 6.4.2 → `svix` | GHSA-w5hq-g745-h8pq | Only `v3`/`v5`/`v6` with caller-supplied buffers are affected; the app doesn't call uuid and doesn't use svix webhooks. Not applicable. **Fixable** by upgrading `resend` within range (6.41.x drops `svix` entirely), but that changes the live email-sending SDK and can't be verified without sending real mail — left for a separate approved task. |
| `postcss-selector-parser` 6.0.10 | exact pin inside `@tailwindcss/typography` 0.5.19 (latest) | GHSA-rj75-hqrm-r3gf, GHSA-67xj-gfww-g738 | Build-time parsing of the site's own CSS. Not applicable. Would need a `pnpm.overrides` entry or an upstream release. |
| `glob` 10.5.0, `minimatch` 9.0.9 | `tailwindcss` 3 → `sucrase` | GHSA-3g3m-2fjr-6pw4, GHSA-g3hv-75wg-m249, GHSA-c859-jr93-m5j4 | Build-time file globbing over repo-controlled patterns. Not applicable. Fixes require major versions (glob 13, minimatch 11) that sucrase doesn't accept; resolves with a Tailwind 4 migration or upstream sucrase update. |
| `semver` 6.3.1 | `next` → `styled-jsx` → `@babel/core` | GHSA-rfgr-cjwv-66j6 | ReDoS when parsing untrusted version ranges. Build tooling only; the app doesn't call semver. Not applicable. Fixed in 6.3.2; clear it with a lockfile refresh. |

## Recommended follow-up

1. Optional: `resend` 6.4 → 6.41 (closes the `uuid` finding). Treat as HIGH risk (live email path); verify with a test send.
2. Optional: refresh the lockfile to pick up `semver` 6.3.2 (build tooling only).

---

## Historical: findings as of 2026-09-25 (before the 16.4.6 upgrade)

### Remaining findings (2026-09-25)

#### `next` — 32 advisories requiring a minor upgrade (≥ 16.2.11, or ≥ 16.3.3 for the two criticals)

No 16.0.x release contains these fixes. Upgrading to 16.3.x is a **minor framework upgrade** and is HIGH risk under `CLAUDE.md`, so it was not done here; it should be its own approved task (bump `next` + `eslint-config-next` together, full build + manual route check).

**Plausibly applicable — main reason to schedule the upgrade:**

| Advisory | Severity | Why it may apply |
|---|---|---|
| GHSA-q4gf-8mx6-v5v3 (CVE-2026-23869), GHSA-8h8q-6873-q5fj (CVE-2026-23870) — RSC DoS | high | Upstream React Server Components deserialization CPU exhaustion affecting App Router apps generally. This site defines no Server Functions, which likely reduces exposure, but the RSC request path is still present; impact is availability only. Fixed in 16.2.3 / 16.2.5. |
| GHSA-wfc6-r584-vfw7, GHSA-vfv6-92ff-j949 — RSC cache poisoning | moderate / low | Depends on shared-cache partitioning. Vercel's CDN is expected to handle RSC `Vary` correctly; not verified. |

**Not materially applicable to the current code/deployment** (would become relevant if the listed feature is adopted or hosting changes):

| Advisory | Severity | Precondition not met |
|---|---|---|
| GHSA-2xp9-vwfh-vxw4 — RCE in Image Optimization (AVIF via libheif) | **critical** | Vercel serves `/_next/image` itself; no AVIF sources; no remote images. **Becomes urgent if self-hosted.** |
| GHSA-p293-qw3h-jr36 — RCE on Windows-hosted servers | **critical** | Not hosted on Windows |
| GHSA-267c-6grr-h53f, GHSA-26hh-7cqf-hhc6, GHSA-492v-c6pp-mqqv, GHSA-36qx-fr4f-26g5, GHSA-6gpp-xcg3-4w24, GHSA-3g8h-86w9-wvmq — middleware/proxy bypass & redirect poisoning | high / low | No middleware/proxy; no i18n; no auth enforced via middleware |
| GHSA-m99w-x7hq-7vfj, GHSA-89xv-2m56-2m9x, GHSA-4c39-4ccg-62r3, GHSA-955p-x3mx-jcvp, GHSA-mq59-m269-xvcx — Server Actions DoS/SSRF/payload/enumeration/CSRF | high / moderate | No Server Actions; host pinned by Vercel |
| GHSA-c4j6-fc7j-m34r — WebSocket upgrade SSRF | high | Self-hosted only; Vercel not affected |
| GHSA-p9j2-gv94-2wf4, GHSA-ggv3-7p47-pfv8 — rewrite SSRF / request smuggling | high / moderate | No rewrites/redirects |
| GHSA-mg66-mrh9-m8jx, GHSA-h27x-g6w4-24gq, GHSA-5f7q-jpqc-wp7h — PPR/Cache Components DoS | high / moderate | PPR / Cache Components not enabled |
| GHSA-h64f-5h5j-jqjh, GHSA-q8wf-6r8g-63ch, GHSA-9g9p-9gw9-jx7f, GHSA-3x4c-7xq6-9pq8 — Image Optimizer DoS / disk growth | moderate | Self-hosted default loader only; Vercel uses its own optimizer; no `remotePatterns` |
| GHSA-ffhc-5mcf-pf4q — XSS with CSP nonces | moderate | No CSP nonces |
| GHSA-gx5p-jg67-6x7h — XSS in `beforeInteractive` scripts | moderate | No `next/script` usage anywhere in the app (the only instance, loading Plausible, was removed) |
| GHSA-68g3-v927-f742, GHSA-4633-3j49-mh5q — fetch response cache confusion | moderate | Server `fetch` is not cached |
| GHSA-jcc7-9wpm-mj36 — dev HMR websocket CSRF | low | `next dev` only; don't expose dev server to untrusted networks |

#### Transitive dependencies that can't be fixed without upgrading a parent package

| Package | Via | Advisories | Assessment |
|---|---|---|---|
| `postcss` 8.4.31 | exact pin inside `next` | GHSA-6g55-p6wh-862q, GHSA-r28c-9q8g-f849, GHSA-qx2v-qp2m-jg93, GHSA-fxqj-rqcc-2cmp | Build-time processing of the site's own CSS only; not reachable with untrusted input. Not applicable. |
| `sharp` 0.34.5 | optional dep of `next` (0.35.x out of range) | GHSA-f88m-g3jw-g9cj, GHSA-rgj7-g3m4-5g8c (libvips/libheif) | Only exercised by Next's self-hosted image optimizer, with trusted local images. Not applicable on Vercel; same caveat as the AVIF critical. |
| `uuid` 10.0.0 | `resend` → `svix` (fix is uuid 11, a major) | GHSA-w5hq-g745-h8pq | Only `v3`/`v5`/`v6` with caller-supplied buffers are affected; the app doesn't call uuid, and Resend's webhook helper (svix) isn't used. Not applicable. Resolves when `resend` updates svix. |

### Recommended follow-up (2026-09-25)

1. **Next.js 16.0 → 16.3.x upgrade** (separate, explicitly approved HIGH-risk task). Closes all remaining `next` advisories, including the two criticals and the RSC DoS pair, and pulls in a newer `sharp`.
2. If hosting ever moves off Vercel, treat that upgrade as urgent: the image-optimizer RCE/DoS and several self-hosted-only advisories would then apply.
