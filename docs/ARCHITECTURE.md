# Architecture Overview

## Design Philosophy
The project follows **UNIX modularity**, **Astro's Island Architecture**, and **modern bundle tree-shaking**:
- Static HTML & CSS by default (`output: 'static'`, `trailingSlash: 'never'`, `compressHTML: true`).
- **Deep Tree-Shaking**:
  - **JS**: Vite 8.4.1 (Rolldown) ES module tree-shaking + `target: 'es2022'` + zero Svelte runtime on `/`, `/privacy`, and `/404`.
  - **CSS**: Tailwind CSS v4 utility pruning + **DaisyUI v5 selective component `include: button, checkbox, select, table`** + Lightning CSS minification + `inlineStylesheets: 'auto'`.
  - **Navigation**: Bandwidth-aware Astro hover prefetch (`prefetch: { prefetchAll: true, defaultStrategy: 'hover' }`).
  - **Icons & Media**: Inline CC0 SVG paths (`PlatformIcon.svelte`), responsive WebP screenshots, and lossless WebP QR (`2.2 KiB`).
- **Auto-Install Developer Experience**: `scripts/ensure-deps.mjs` runs via `"predev"` in `package.json`.
- Dedicated **`vite.config.ts`** (Vite `^8.4.1`) imported directly by **`astro.config.ts`** as SSOT.
- See [`docs/DESIGN_SYSTEM.md`](DESIGN_SYSTEM.md) for locked visual, Laptop mockup, wave, Trakteer, and 2026 Anti-AI-Slop invariants.

## Layer Breakdown
1. **Build & Bundler Layer (`vite.config.ts`, `astro.config.ts`, `scripts/ensure-deps.mjs`)**: Vite bundler/plugin config, Astro routing/prefetch config, and dev dependency guard.
2. **Configuration Layer (`src/config/`)**: Static, strongly-typed content definitions (`site.ts`, `features.ts`, `faq.ts`, `privacy.ts`, `donate.ts`).
3. **GitHub Releases Domain Layer (`src/lib/github/`)**: `types.ts`, `classifier.ts`, `markdown.ts` (full responsive XSS-safe GFM renderer), `client.ts`, `os-detect.ts`.
4. **Anonymous Telemetry Layer (`src/lib/metrics/`, `netlify/functions/metrics.ts`, `db/migrations/001_daily_metrics.sql`)**: Strict allowlist validator, non-blocking `sendBeacon` client honoring DNT/GPC, and Netlify Function v2 writing daily aggregate counts to Neon PostgreSQL with zero PII.
5. **Presentation Layer (`src/layouts/`, `src/components/`, `src/pages/`)**: `BaseLayout.astro`, `WaveDivider.astro`, `HeroCarousel.astro` (Laptop mockup), `PlatformIcon.svelte`, and `ReleaseExplorer.svelte`.
