# Changelog

All notable changes to the Typing FreeX Official Website are documented here.

## [2.7.0] - 2026-12-04

### Added
- **SPA-Like Instant Navigation (`BaseLayout.astro`)**: Enabled Astro 7's native `<ClientRouter fallback="swap" />` (`astro:transitions`) with a crisp 160ms View Transition cross-fade (`prefers-reduced-motion` compliant) and `transition:persist` on `<Footer />` and `<BackToTop />` for fast, low-bandwidth navigation between `/`, `/download`, and `/privacy`.

### Improved
- **Frameless Mobile Hamburger & Zero-Shift Floating Overlay (`Navbar.astro`, `global.css`, `Hero.astro`, `SubpageHeader.astro`)**: Stripped box/outline chrome from `#tfx-nav-toggle` to a minimal 3-line icon (`stroke-width="1.8"`, 44×44px tap target), moved `#tfx-mobile-menu` out of document flow (`absolute inset-x-4 top-full z-50`, `CLS = 0`) with a lightweight click-away scrim (`fixed inset-0 z-40`), and removed `contain: layout` from `.brand-gradient-bg` so fixed scrims and dropdowns never clip or stretch background layouts.
- **ArcaneChat-Style Mobile Portrait Responsiveness**: Centered mobile hero headline, subtitle, and side-by-side dual pill buttons (`Download` + `Read More`, fitting cleanly on 360px screens), and tightened mobile spacing/typography across `FeatureGrid.astro`, `FaqSection.astro`, `DonateSection.astro`, and `Footer.astro`.
- **SPA-Safe Client Script Lifecycles**: Refactored `Navbar.astro`, `HeroCarousel.astro`, `BaseLayout.astro`, and `BackToTop.astro` scripts to initialize on `astro:page-load` and tear down listeners/intervals on `astro:before-swap` via `AbortController`.
- **Documentation Sync**: Updated `docs/ARCHITECTURE.md`, `docs/DESIGN_SYSTEM.md`, `AGENTS.md`, and `README.md`.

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
