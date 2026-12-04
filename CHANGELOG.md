# Changelog

All notable changes to the Typing FreeX Official Website are documented here.

## [2.6.0] - 2026-12-04

### Added
- Native **Cloudflare Pages** support with zero badge and unlimited free bandwidth:
  - `functions/api/metrics.ts` (Cloudflare Pages Function at `POST /api/metrics` writing anonymous daily aggregate counts to Neon PostgreSQL with the same strict allowlist).
  - `public/_headers` (Cloudflare Pages CSP, security headers, and immutable `/images/*` caching).
- Updated `docs/DEPLOYMENT.md` and `tsconfig.json` (`functions/**/*`).

## [2.5.1] - 2026-12-04

### Changed
- Upgraded to **`pnpm@12.26.0`** (`>=12.0.0`) with a supply-chain policy compliant `pnpm-lock.yaml`, and refined `/download` eyebrow to `Downloads`.

## [2.5.0] - 2026-12-04

### Added
- Anonymous, cookieless website telemetry via Netlify Function v2 (`netlify/functions/metrics.ts`) + Neon PostgreSQL (`@neondatabase/serverless@^1.2.2`), `docs/TELEMETRY_NEON.md`, and `.env.example`.

### Fixed
- Fixed blank `/download` screen when unchecking `Pre-releases` and upgraded `src/lib/github/markdown.ts` to a full responsive XSS-safe GFM renderer.

## [2.4.0] - 2026-12-04

### Added
- `scripts/ensure-deps.mjs` (`predev` auto-install), DaisyUI v5 selective component tree-shaking, Astro hover prefetch, `es2022` target, and GNU Free Software terminology.

## [2.3.0] - 2026-12-04

### Changed
- Redesigned `HeroCarousel.astro` into a compact responsive Laptop hardware mockup straddling the middle of the hero SVG wave curve.

## [2.2.0] - 2026-12-04

### Added
- `PlatformIcon.svelte`: Official CC0-1.0 SVG logos from Simple Icons for GNU/Linux, Windows, macOS, AppImage, DEB, Flatpak, and RPM on `/download`.

## [2.1.0] - 2026-12-04

### Added
- Official Trakteer donation integration (`https://trakteer.id/gnurendang`) with lossless WebP QR (`2.2 KiB`) and 2026 Anti-AI-Slop rules.

## [2.0.0] - 2026-12-04

### Added
- 3-screen WebP `HeroCarousel.astro`, 1:1 asymmetric `WaveDivider.astro`, Typing FreeX Obsidian–Cobalt–Azure palette, and Footer-only GitHub links.
