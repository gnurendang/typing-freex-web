# Architecture Overview

## Design Philosophy
The project follows **UNIX modularity**, **Astro's Island Architecture**, **native SPA-like transitions (`<ClientRouter />`)**, and **modern bundle tree-shaking**:
- Static HTML & CSS by default (`output: 'static'`, `trailingSlash: 'never'`, `compressHTML: true`).
- **SPA-Like Instant Navigation (`<ClientRouter fallback="swap" />`)**:
  - `src/layouts/BaseLayout.astro` enables Astro 7's built-in `<ClientRouter fallback="swap" />` from `'astro:transitions'`, paired with hover prefetching (`prefetch: { prefetchAll: true, defaultStrategy: 'hover' }`).
  - Route changes (`/`, `/download`, `/privacy`, `/404`) swap only the compact HTML payload (~3–6 KiB) with a crisp 160ms View Transition cross-fade (automatically disabled under `prefers-reduced-motion: reduce`), keeping CSS warm in memory and persisting static chrome (`<Footer transition:persist="tfx-footer" />` and `<BackToTop transition:persist="tfx-back-to-top" />`).
  - **Mandatory Client Script Lifecycle Contract**: Because bundled `<script>` modules execute once on initial load, all interactive `.astro` scripts (`Navbar.astro`, `HeroCarousel.astro`, `BaseLayout.astro`, `BackToTop.astro`) initialize on `astro:page-load` and tear down listeners/intervals cleanly on `astro:before-swap` via `AbortController`.
  - Svelte 5 islands (`ReleaseExplorer.svelte` with `client:idle` on `/download`) are natively hydrated on entry and unmounted on leave by Astro's `<ClientRouter />`.
- **Deep Tree-Shaking**:
  - **JS**: Vite 8.4.1 (Rolldown) ES module tree-shaking + `target: 'es2022'` + zero Svelte runtime on `/`, `/privacy`, and `/404`.
  - **CSS**: Tailwind CSS v4 utility pruning + **DaisyUI v5 selective component `include: button, checkbox, select, table`** + Lightning CSS minification + `inlineStylesheets: 'auto'`.
  - **Icons & Media**: Inline CC0 SVG paths (`PlatformIcon.svelte`), responsive WebP screenshots, and lossless WebP QR (`2.2 KiB`).
- **Auto-Install Developer Experience**: `scripts/ensure-deps.mjs` runs via `"predev"` in `package.json`.
- Dedicated **`vite.config.ts`** (Vite `^8.4.1`) imported directly by **`astro.config.ts`** as SSOT.
- See [`docs/DESIGN_SYSTEM.md`](DESIGN_SYSTEM.md) for locked visual, mobile responsive, Laptop mockup, wave, Trakteer, and 2026 Anti-AI-Slop invariants.

## Layer Breakdown
1. **Build & Bundler Layer (`vite.config.ts`, `astro.config.ts`, `scripts/ensure-deps.mjs`)**: Vite bundler/plugin config, Astro routing/prefetch config, and dev dependency guard.
2. **Configuration Layer (`src/config/`)**: Static, strongly-typed content definitions (`site.ts`, `features.ts`, `faq.ts`, `privacy.ts`, `donate.ts`).
3. **GitHub Releases Domain Layer (`src/lib/github/`)**: `types.ts`, `classifier.ts`, `markdown.ts` (full responsive XSS-safe GFM renderer), `client.ts`, `os-detect.ts`.
4. **Anonymous Telemetry Layer (`src/lib/metrics/`, `functions/api/metrics.ts`, `netlify/functions/metrics.ts`, `db/migrations/001_daily_metrics.sql`)**: Strict allowlist validator, non-blocking `sendBeacon` client honoring DNT/GPC, and Cloudflare Pages / Netlify Functions writing daily aggregate counts to Neon PostgreSQL with zero PII.
5. **Presentation Layer (`src/layouts/`, `src/components/`, `src/pages/`)**: `BaseLayout.astro` (`<ClientRouter />`), `Navbar.astro` (frameless mobile hamburger + out-of-flow floating overlay), `WaveDivider.astro`, `HeroCarousel.astro` (Laptop mockup), `PlatformIcon.svelte`, and `ReleaseExplorer.svelte`.
