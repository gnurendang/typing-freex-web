# Changelog

All notable changes to the Typing FreeX Official Website are documented here.

## [2.10.1] - 2026-12-05

### Improved
- **Cleaner, User-Choice `/download` Layout (`ReleaseExplorer.svelte`, `AssetRow.svelte`)**: Removed the "Recommended" strip and "Recommended" inline label completely so users freely choose any installer format on equal footing from clean OS tabs with Quiet Chrome buttons (`hover` accent `#1d7bf2`), while keeping WCAG 2.1 AA contrast, 44px mobile tap targets, un-truncated sizes, and full readable filenames intact.
- **Documentation Sync**: Updated `docs/DESIGN_SYSTEM.md`, `AGENTS.md`, and `README.md`.

## [2.10.0] - 2026-12-05

### Fixed
- **Android Fractional-DPR 1px Wave Seam (`WaveDivider.astro`)**: Added `-mb-[2px]` / `-mt-[2px]` overlap with a solid 2px white seam-cap strip across `hero-bottom`, `subpage-bottom`, and `footer-top` so fractional-DPR Android displays never bleed a 1px blue horizontal hairline below the wave on `/`, `/download`, `/privacy`, or `Footer`.
- **Truncated Mobile File Sizes (`AssetRow.svelte`)**: Promoted `{asset.sizeFormatted}` (`87.5 MiB`, `11.7 MiB`, `10.9 MiB`) with `shrink-0` into the format/architecture header row and gave `{asset.name}` its own `break-all` line so sizes and extensions are never clipped (`87....` / `10.9...`) on narrow Android viewports.

### Improved
- **WCAG 2.1 AA Accessibility & Mobile Ergonomics (`AssetRow.svelte`, `ReleaseExplorer.svelte`, `download.astro`)**: Upgraded all `text-slate-400` metadata to WCAG AA-compliant `text-slate-500` (`4.76:1`) / `text-slate-600` (`7.58:1`), enforced `min-h-[44px]` mobile touch targets on all Download buttons and OS tabs, added descriptive unique `aria-label` attributes + visible keyboard focus rings, and added `pb-16` mobile bottom clearance for `BackToTop`.
- **Documentation Sync**: Updated `docs/DESIGN_SYSTEM.md`, `AGENTS.md`, and `README.md`.

## [2.9.0] - 2026-12-05

### Improved
- **Professional Desktop Software `/download` UX (`ReleaseExplorer.svelte`, `AssetRow.svelte`)**:
  - Removed confusing raw GitHub per-file and aggregate download counters (`1 downloads`, `2 downloads`, `11 downloads`) and ambiguous raw file counts (`10 files`).
  - Deduplicated version tag display when `selectedRelease.title` already contains `tagName` (eliminating `Typing FreeX v0.1.1 v0.1.1`), replacing the metadata subtitle with clean `Released Dec 5, 2026 · Stable · GNU AGPL-3.0`.
  - Simplified the *Previous Versions* table to `Version`, `Released`, `Channel`, and `Action`.

## [2.8.0] - 2026-12-05

### Added
- **Cloudflare & Netlify Edge-Cached `/api/releases` (`functions/api/releases.ts`, `netlify/functions/releases.ts`)**: Dual-layer edge cache (`caches.default` + 5-min in-isolate memory), server-side `GITHUB_TOKEN` (5,000 req/hr), conditional `If-None-Match` ETag (`304` = 0 rate-limit cost), and `Cache-Control: public, max-age=120, s-maxage=300, stale-while-revalidate=86400`.
- **Verified Build-Time Snapshot Fallback (`src/data/releases-snapshot.json`, `src/lib/github/snapshot.ts`)**: Seeded from live verified `v0.1.1` release metadata and wired into `src/pages/download.astro` so `/download` never bakes an empty `"Unable to load releases"` error state.
- **Event-Driven Releases Guide (`docs/EVENT_DRIVEN_RELEASES.md`)**: 2-minute zero-cost setup wiring GitHub `Releases` Webhook directly to Cloudflare Pages Deploy Hook for automatic ~35s static rebuilds on every new release.

### Improved
- **Instant 0ms Zero-Flicker `/download` (`ReleaseExplorer.svelte`, `src/lib/github/client.ts`)**: Eliminated unconditional blocking `refreshLive()` on mount, migrated browser cache from `sessionStorage` (5 min) to persistent `localStorage` SWR (`tfx_gh_releases_v2`, 15 min fresh / 7-day stale backup), added `isResultNewer()` so fresh event-driven SSG deploys always beat stale cache, and made manual **Refresh** non-destructive on network errors.

## [2.7.0] - 2026-12-04

### Added
- **SPA-Like Instant Navigation (`BaseLayout.astro`)**: Enabled Astro 7's native `<ClientRouter fallback="swap" />` (`astro:transitions`) with a crisp 160ms View Transition cross-fade (`prefers-reduced-motion` compliant) and `transition:persist` on `<Footer />` and `<BackToTop />`.

### Improved
- **Frameless Mobile Hamburger & Zero-Shift Floating Overlay (`Navbar.astro`, `global.css`, `Hero.astro`, `SubpageHeader.astro`)**: Minimal 3-line icon, out-of-flow floating menu (`CLS = 0`), and ArcaneChat-style centered mobile hero.

## [2.6.1] - 2026-12-04

### Improved
- **60 FPS Smooth Scrolling**: `content-visibility: auto`, lightweight `box-shadow`, state-guarded `BackToTop.astro`, and `touch-action: manipulation`.

## [2.6.0] - 2026-12-04

### Added
- Native **Cloudflare Pages** support (`functions/api/metrics.ts` + `public/_headers`).

## [2.5.1] - 2026-12-04

### Changed
- Upgraded to **`pnpm@12.26.0`** (`>=12.0.0`) with a supply-chain policy compliant `pnpm-lock.yaml`.

## [2.5.0] - 2026-12-04

### Added
- Anonymous, cookieless website telemetry (`netlify/functions/metrics.ts` + Neon PostgreSQL), `docs/TELEMETRY_NEON.md`, `.env.example`, full responsive XSS-safe GFM renderer, and pre-release uncheck recovery state.
