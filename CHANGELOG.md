# Changelog

All notable changes to the Typing FreeX Official Website are documented here.

## [2.5.1] - 2026-12-04

### Changed
- Upgraded `packageManager` and `engines.pnpm` from `pnpm@10.12.1` to latest stable **`pnpm@12.26.0`** (`>=12.0.0`) across `package.json`, `compose.yaml`, `docs/CONTAINER_DEV.md`, and regenerated `pnpm-lock.yaml`.

## [2.5.0] - 2026-12-04

### Added
- Anonymous, cookieless website telemetry via Netlify Function v2 (`netlify/functions/metrics.ts`, `POST /api/metrics`) + Neon Serverless PostgreSQL (`@neondatabase/serverless@^1.2.2`, `db/migrations/001_daily_metrics.sql`).
- `.env.example`, `docs/TELEMETRY_NEON.md`, and expanded `docs/DEPLOYMENT.md` (`GITHUB_TOKEN` guide).

### Fixed
- Fixed blank `/download` screen when unchecking `Pre-releases` in `ReleaseExplorer.svelte`.
- Upgraded `src/lib/github/markdown.ts` to a full zero-dependency XSS-safe GFM renderer (tables, fenced code blocks, blockquotes, `h1`–`h5`, italic) and dynamic `SHA256SUMS.txt` detection in `VerifyDrawer.svelte`.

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

## [1.2.0] - 2026-12-03

### Added
- Dedicated `vite.config.ts` imported by `astro.config.ts` as SSOT for Vite 8.4.1.

## [1.1.0] - 2026-12-03

### Added
- Explicit `vite@^8.4.1` for strict `pnpm` and `docs/CONTAINER_DEV.md`.

## [1.0.0] - 2026-12-03

### Added
- Initial Astro 7 + Svelte 5 + Tailwind CSS v4 + DaisyUI 5 website, verified GitHub Releases `/download` portal, Podman local dev setup, and SPDX `AGPL-3.0-only` license automation.
