# Changelog

All notable changes to the Typing FreeX Official Website are documented here.

## [3.0.3] - 2026-12-15

### Added
- **Quota-Saving Event-Driven Cloudflare Pages Webhook Gatekeeper (`functions/api/rebuild.ts`, `src/lib/github/webhook.ts`, `src/lib/github/edge-cache.ts`)**: New `POST /api/rebuild` Pages Function that verifies GitHub `X-Hub-Signature-256` via constant-time Web Crypto HMAC-SHA256, filters `release` events strictly to non-draft `published`, `deleted`, `edited`, and `unpublished` (ignoring `created`, duplicate `released`, `prereleased`, and drafts to protect Cloudflare Pages' 500 builds/month free quota), immediately purges `/api/releases` from Cloudflare Edge & isolate cache (< 1s), and triggers `CF_DEPLOY_HOOK_URL` for a clean SSG rebuild (~35s).
- **Expanded Unit Test Suite (`tests/github-releases.test.ts`)**: Added tests for deleted top releases, all-releases-deleted (`status: 'empty'`), stale cache non-overwrite after SSG deletion rebuild, constant-time HMAC-SHA256 signature verification, and webhook action/draft filtering.

### Fixed
- **Deleted-Release Cache Rejection Bug (`src/lib/github/client.ts`)**: Refactored `isResultNewer()` to use `fetchedAt` as the primary truth clock (with source authority `live` > `edge` > `build` > `cache` > `snapshot` as tie-breaker) so deleted/unpublished releases and empty lists always supersede stale `localStorage` caches and older SSG builds.
- **Active Version Reset on Deletion (`src/components/downloads/ReleaseExplorer.svelte`)**: Updated `applyFreshReleases()` and `onMount()` so deleting the currently viewed `selectedTag` (or all releases) immediately switches to the newest valid release or `EmptyReleaseState` and syncs `localStorage` without broken 404 links.

### Documentation
- Updated `docs/EVENT_DRIVEN_RELEASES.md`, `docs/DEPLOYMENT.md`, `docs/ARCHITECTURE.md`, `AGENTS.md`, `README.md`, and `.env.example` with step-by-step `/api/rebuild` setup, event filter matrix, and an optional debounced GitHub Actions workflow template.

## [3.0.2] - 2026-12-08

### Fixed
- **Mobile Overflow & Clipping in Checksum Verification Drawer (`VerifyDrawer.svelte`)**: Added `min-w-0` to the CSS Grid container and grid children (`grid-cols-1 sm:grid-cols-2`), `w-full max-w-full overflow-x-auto` to `<pre>` command blocks, and wrapping (`whitespace-normal break-all max-w-full`) to verification file links so long filenames, dark command boxes, and `Copy` buttons never overflow or clip on mobile screens.

## [3.0.1] - 2026-12-08

### Added
- **Official Astro 7 Technical & Semantic SEO (`astro.config.ts`, `SeoHead.astro`, `src/lib/seo/jsonld.ts`, `public/robots.txt`, `public/site.webmanifest`)**: Canonical `https://typing-freex.unix.my.id`, `@astrojs/sitemap@^3.7.7` (excluding `/404`), absolute Open Graph/Twitter cards, XSS-safe Schema.org JSON-LD (`WebSite`, `SoftwareApplication`, `FAQPage`, `BreadcrumbList`), `noindex` on `/404`, `tests/seo.test.ts`, and `docs/SEO.md`.

### Improved
- Removed residual pre-heading eyebrow kickers on `privacy.astro` and `404.astro`.

## [3.0.0] - 2026-12-07

### Fixed
- **Automatic Latest-Release Switching on `/download` (`ReleaseExplorer.svelte`, `src/lib/github/client.ts`)**: Fixed the `selectedTag` stale-lock bug via `userPickedVersion` tracking and `visibilitychange` silent revalidation.
- **Faster 60-Second Zero-Cost ETag SWR (`client.ts`, `functions/api/releases.ts`, `netlify/functions/releases.ts`)**: Tuned client & edge SWR to 60s with 0-cost ETag `304`, strengthened `isResultNewer()`, and refreshed `releases-snapshot.json` (`v0.1.2` + `v0.1.1`).

### Improved
- Removed pre-heading eyebrow kickers on home & `/download`, and replaced `transition-all` in `BackToTop.astro` and `HeroCarousel.astro` with explicit GPU-friendly transitions.

## [2.10.1] - 2026-12-05

### Improved
- Removed "Recommended" strip and label on `/download` for clean, equal-footing user choice.

## [2.10.0] - 2026-12-05

### Fixed
- Eliminated Android fractional-DPR 1px SVG wave seam (`WaveDivider.astro`), fixed truncated mobile file sizes (`AssetRow.svelte`), and enforced WCAG 2.1 AA contrast + 44px mobile tap targets.
