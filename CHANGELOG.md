# Changelog

All notable changes to the Typing FreeX Official Website are documented here.

## [3.0.0] - 2026-12-07

### Fixed
- **Automatic Latest-Release Switching on `/download` (`ReleaseExplorer.svelte`, `src/lib/github/client.ts`)**: Fixed the `selectedTag` stale-lock bug where receiving newer releases (`v0.1.2` over `v0.1.1`) from `/api/releases` kept the page stuck on the older pre-rendered tag. Added `userPickedVersion` tracking so background sync and tab-return (`visibilitychange`) automatically switch to newly published releases unless the visitor explicitly chose an older version.
- **Faster 60-Second Zero-Cost ETag SWR (`client.ts`, `functions/api/releases.ts`, `netlify/functions/releases.ts`)**: Lowered client & edge SWR fresh window from 15m/5m to **60 seconds** (`Cache-Control: public, max-age=30, s-maxage=60, stale-while-revalidate=86400`), backed by server-side `GITHUB_TOKEN` + `If-None-Match` (`304` = 0 GitHub quota cost), prioritized newer release IDs/`publishedAt` in `isResultNewer()`, and refreshed `src/data/releases-snapshot.json` with verified `v0.1.2` + `v0.1.1`.

### Improved
- **Full-Site Anti-AI-Slop & Performance Polish**:
  - Removed redundant pre-heading eyebrow kickers (`App Features`, `Help`, `Donate`, `Downloads`) from `FeatureGrid.astro`, `FaqSection.astro`, `DonateSection.astro`, and `download.astro` so every section opens cleanly with its `<h1>`/`<h2>`.
  - Replaced remaining `transition-all` declarations in `BackToTop.astro` and `HeroCarousel.astro` with explicit GPU-friendly properties (`transition-[opacity,transform]` and `transition-[width,background-color]`).
- **Tests & Documentation Sync**: Expanded `tests/github-releases.test.ts` for 60s SWR + `v0.1.2` over `v0.1.1` precedence, and updated `docs/EVENT_DRIVEN_RELEASES.md`, `docs/ARCHITECTURE.md`, `docs/DESIGN_SYSTEM.md`, `AGENTS.md`, and `README.md`.

## [2.10.1] - 2026-12-05

### Improved
- **Cleaner, User-Choice `/download` Layout (`ReleaseExplorer.svelte`, `AssetRow.svelte`)**: Removed the "Recommended" strip and "Recommended" inline label completely so users freely choose any installer format on equal footing from clean OS tabs with Quiet Chrome buttons (`hover` accent `#1d7bf2`).

## [2.10.0] - 2026-12-05

### Fixed
- **Android Fractional-DPR 1px Wave Seam (`WaveDivider.astro`)**: Added `-mb-[2px]` / `-mt-[2px]` overlap with a solid 2px white seam-cap strip across all three wave variants.
- **Truncated Mobile File Sizes (`AssetRow.svelte`)**: Promoted `{asset.sizeFormatted}` into the header row and gave `{asset.name}` its own `break-all` line with WCAG 2.1 AA contrast and 44px mobile touch targets.

## [2.9.0] - 2026-12-05

### Improved
- Removed raw GitHub download counters (`1 downloads`, `11 downloads`), deduplicated version tags, and simplified *Previous Versions*.

## [2.8.0] - 2026-12-05

### Added
- Cloudflare & Netlify edge-cached `/api/releases`, verified build-time snapshot fallback, persistent `localStorage` SWR, and `docs/EVENT_DRIVEN_RELEASES.md`.

## [2.7.0] - 2026-12-04

### Added
- Astro 7 `<ClientRouter fallback="swap" />`, persisted `<Footer />` & `<BackToTop />`, frameless mobile hamburger overlay (`CLS = 0`), and ArcaneChat-style centered mobile hero.

## [2.6.0–2.6.1] - 2026-12-04

### Added & Improved
- Native Cloudflare Pages support (`functions/api/metrics.ts` + `public/_headers`) and 60 FPS scroll optimizations.
