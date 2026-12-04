# Changelog

All notable changes to the Typing FreeX Official Website are documented here.

## [2.6.1] - 2026-12-04

### Improved
- **Mobile Vertical Navbar & Hamburger UX (`Navbar.astro`)**: Replaced `<details>` popover with an accessible 44×44px hamburger/close toggle and full-width vertical menu panel that auto-closes on link tap, outside tap, `Escape`, or desktop resize.
- **60 FPS Smooth Scrolling**: Added `content-visibility: auto` on below-the-fold sections (`.cv-section`), replaced GPU-heavy `drop-shadow` filter in `HeroCarousel.astro` with lightweight `box-shadow`, added state-guarded scroll handling in `BackToTop.astro` (zero redundant DOM writes per frame), and added `touch-action: manipulation`.

## [2.6.0] - 2026-12-04

### Added
- Native **Cloudflare Pages** support (`functions/api/metrics.ts` + `public/_headers`) with zero badge and unlimited free bandwidth.

## [2.5.1] - 2026-12-04

### Changed
- Upgraded to **`pnpm@12.26.0`** (`>=12.0.0`) with a supply-chain policy compliant `pnpm-lock.yaml`, and refined `/download` eyebrow to `Downloads`.

## [2.5.0] - 2026-12-04

### Added
- Anonymous, cookieless website telemetry (`netlify/functions/metrics.ts` + Neon PostgreSQL), `docs/TELEMETRY_NEON.md`, `.env.example`, full responsive XSS-safe GFM renderer, and pre-release uncheck recovery state.
