# Changelog

All notable changes to the Typing FreeX Official Website are documented here.

## [3.0.1] - 2026-12-08

### Added
- **Official Astro 7 Technical & Semantic SEO (`astro.config.ts`, `SeoHead.astro`, `src/lib/seo/jsonld.ts`, `public/robots.txt`, `public/site.webmanifest`)**:
  - Updated canonical `site` origin to **`https://typing-freex.unix.my.id`** (consolidating search authority from `typing-freex.pages.dev`).
  - Installed official `@astrojs/sitemap@^3.7.7` generating `sitemap-index.xml` and `sitemap-0.xml` (excluding `/404`), linked in both `<head>` and `public/robots.txt` (`Disallow: /api/`).
  - Upgraded Open Graph & Twitter Card tags to full absolute URLs (`https://typing-freex.unix.my.id/images/typing-freex-quote.webp`, `1440×867`, `og:image:alt`, `og:site_name`, `og:locale`).
  - Added XSS-safe Schema.org JSON-LD (`WebSite`, `SoftwareApplication`, `FAQPage`, `BreadcrumbList`) with zero runtime JS overhead, marked `/404` `noindex, nofollow`, and added `tests/seo.test.ts` + `docs/SEO.md`.

### Improved
- **Final Eyebrow Cleanup (`privacy.astro`, `404.astro`)**: Removed the last two pre-heading eyebrow kickers so every page opens directly with `<h1>`.
- **Documentation Sync**: Updated `docs/ARCHITECTURE.md`, `docs/DEPLOYMENT.md`, `AGENTS.md`, and `README.md`.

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
