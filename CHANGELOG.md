# Changelog

All notable changes to the Typing FreeX Official Website are documented here.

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
