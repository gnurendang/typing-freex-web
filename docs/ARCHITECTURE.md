# Architecture Overview

## Design Philosophy
The project follows **UNIX modularity**, **Astro's Island Architecture**, **native SPA-like transitions (`<ClientRouter />`)**, **event-driven release auto-rebuilds + 60-second edge caching**, **zero-JS static SEO (`@astrojs/sitemap` + JSON-LD)**, and **modern bundle tree-shaking**:
- Static HTML & CSS by default (`output: 'static'`, `trailingSlash: 'never'`, `compressHTML: true`).
- **Official Astro 7 SEO & Structured Data Layer (`docs/SEO.md`)**:
  - Canonical origin set to `https://typing-freex.unix.my.id` in `astro.config.ts` and `src/config/site.ts` (consolidating authority from `typing-freex.pages.dev`).
  - Official `@astrojs/sitemap` generates `sitemap-index.xml` and `sitemap-0.xml` (excluding `/404`), advertised in `public/robots.txt` and `SeoHead.astro`.
  - `src/lib/seo/jsonld.ts` builds XSS-safe Schema.org JSON-LD (`WebSite`, `SoftwareApplication`, `FAQPage`, `BreadcrumbList`) rendered statically in `<head>` with 0 bytes of runtime JS.
- **4-Layer Event-Driven `/download` Pipeline (`docs/EVENT_DRIVEN_RELEASES.md`)**:
  1. **Instant Static HTML (SSG) + Verified Snapshot Fallback**: `download.astro` pre-renders releases at build time and falls back to `src/data/releases-snapshot.json` via `loadFallbackSnapshot()` if GitHub API is unreachable—guaranteeing `0ms` paint and zero baked error pages.
  2. **Quota-Saving Webhook Gatekeeper (`functions/api/rebuild.ts`, `src/lib/github/webhook.ts`)**: Verifies GitHub `X-Hub-Signature-256` via Web Crypto constant-time HMAC-SHA256, filters `release` events strictly to non-draft `published`, `deleted`, `edited` plus `unpublished` (ignoring `created`, duplicate `released`, `prereleased`, and drafts), immediately purges `/api/releases` from Cloudflare Edge & isolate cache, and triggers `CF_DEPLOY_HOOK_URL`.
  3. **Edge-Cached `/api/releases`**: `functions/api/releases.ts` (Cloudflare Pages, sharing `src/lib/github/edge-cache.ts` with `/api/rebuild`) and `netlify/functions/releases.ts` (Netlify) proxy GitHub Releases with server-side `GITHUB_TOKEN` (5,000 req/hr), ETag `If-None-Match` (`304` = 0 quota cost), dual edge caching (`caches.default` + **60s** in-isolate memory), and `Cache-Control: public, max-age=30, s-maxage=60, stale-while-revalidate=86400`.
  4. **Zero-Glitch `localStorage` SWR & Deleted-Release Recovery**: `ReleaseExplorer.svelte` reconciles `initialData` against `localStorage` (`tfx_gh_releases_v2`, 60s fresh / 7-day stale backup) using `isResultNewer()` (`fetchedAt` primary truth clock + source authority tie-breaker), revalidates silently on mount and `visibilitychange`, advances `selectedTag` to newly published releases unless `userPickedVersion` is true, and immediately resets `selectedTag` if the viewed release is deleted or all releases become empty.
- **SPA-Like Instant Navigation (`<ClientRouter fallback="swap" />`)**:
  - `src/layouts/BaseLayout.astro` enables Astro 7's built-in `<ClientRouter fallback="swap" />` from `'astro:transitions'`, paired with hover prefetching (`prefetch: { prefetchAll: true, defaultStrategy: 'hover' }`).
  - Route changes (`/`, `/download`, `/privacy`, `/404`) swap only the compact HTML payload (~3–6 KiB) with a crisp 160ms View Transition cross-fade (`prefers-reduced-motion` compliant), persisting static chrome (`<footer transition:persist="tfx-footer">` and `<button transition:persist="tfx-back-to-top">`).
  - **Mandatory Client Script Lifecycle Contract**: All interactive `.astro` scripts (`Navbar.astro`, `HeroCarousel.astro`, `BaseLayout.astro`, `BackToTop.astro`) initialize on `astro:page-load` and tear down listeners/intervals cleanly on `astro:before-swap` via `AbortController`.
- **Deep Tree-Shaking**:
  - **JS**: Vite 8.4.1 (Rolldown) ES module tree-shaking + `target: 'es2022'` + zero Svelte runtime on `/`, `/privacy`, and `/404`.
  - **CSS**: Tailwind CSS v4 utility pruning + **DaisyUI v5 selective component `include: button, checkbox, select, table`** + Lightning CSS minification + `inlineStylesheets: 'auto'`.
  - **Icons & Media**: Inline CC0 SVG paths (`PlatformIcon.svelte`), responsive WebP screenshots, and lossless WebP QR (`2.2 KiB`).
- Dedicated **`vite.config.ts`** (Vite `^8.4.1`) imported directly by **`astro.config.ts`** as SSOT.
- See [`docs/DESIGN_SYSTEM.md`](DESIGN_SYSTEM.md) for locked visual, mobile responsive, Laptop mockup, wave, Trakteer, and 2026 Anti-AI-Slop invariants.

## Layer Breakdown
1. **Build & Bundler Layer (`vite.config.ts`, `astro.config.ts`, `scripts/ensure-deps.mjs`)**: Vite bundler/plugin config, Astro routing/prefetch/`@astrojs/sitemap` config, and dev dependency guard.
2. **Configuration Layer (`src/config/`)**: Static, strongly-typed content definitions (`site.ts`, `features.ts`, `faq.ts`, `privacy.ts`, `donate.ts`).
3. **SEO & Structured Data Layer (`src/lib/seo/jsonld.ts`, `src/components/layout/SeoHead.astro`, `public/robots.txt`, `public/site.webmanifest`)**: Canonical tags, absolute Open Graph/Twitter cards, XML sitemap discovery, and Schema.org JSON-LD.
4. **GitHub Releases Domain & Edge Layer (`src/lib/github/`, `src/data/releases-snapshot.json`, `functions/api/releases.ts`, `functions/api/rebuild.ts`, `netlify/functions/releases.ts`)**: `types.ts`, `classifier.ts`, `markdown.ts`, `client.ts`, `edge-cache.ts`, `webhook.ts`, `snapshot.ts`, `os-detect.ts`.
5. **Anonymous Telemetry Layer (`src/lib/metrics/`, `functions/api/metrics.ts`, `netlify/functions/metrics.ts`, `db/migrations/001_daily_metrics.sql`)**: Strict allowlist validator, non-blocking `sendBeacon` client honoring DNT/GPC, and Cloudflare Pages / Netlify Functions writing daily aggregate counts to Neon PostgreSQL with zero PII.
6. **Presentation Layer (`src/layouts/`, `src/components/`, `src/pages/`)**: `BaseLayout.astro` (`<ClientRouter />`), `SeoHead.astro`, `Navbar.astro`, `WaveDivider.astro`, `HeroCarousel.astro`, `PlatformIcon.svelte`, and `ReleaseExplorer.svelte`.
