# Typing FreeX — Official Website

[![License: AGPL-3.0-only](https://img.shields.io/badge/License-AGPL--3.0--only-blue.svg)](LICENSE)
[![Astro 7](https://img.shields.io/badge/Astro-7.4-1d7bf2.svg)](https://astro.build)
[![Vite 8](https://img.shields.io/badge/Vite-8.4-133b7c.svg)](https://vite.dev)
[![Svelte 5](https://img.shields.io/badge/Svelte-5-ff3e00.svg)](https://svelte.dev)
[![Tailwind CSS v4](https://img.shields.io/badge/Tailwind_CSS-v4-0ea5e9.svg)](https://tailwindcss.com)
[![DaisyUI 5](https://img.shields.io/badge/DaisyUI-5-1d7bf2.svg)](https://daisyui.com)

Official landing page and verified desktop download portal for **[Typing FreeX](https://github.com/gnurendang/typing-freex)** (`https://typing-freex.unix.my.id`) — a fast, strictly offline **free software** desktop typing test engine licensed under GNU AGPL-3.0-only.

## Highlights

- **Official Astro 7 Technical & Semantic SEO**: Canonical consolidation (`https://typing-freex.unix.my.id`), official `@astrojs/sitemap` (`sitemap-index.xml` excluding `/404`), `robots.txt`, `site.webmanifest`, absolute Open Graph/Twitter cards, and XSS-safe Schema.org JSON-LD (`WebSite`, `SoftwareApplication`, `FAQPage`, `BreadcrumbList`) with zero runtime JS overhead.
- **Event-Driven Auto-Rebuild & Zero-Glitch Release Sync**: Built-in Cloudflare Pages webhook gatekeeper (`POST /api/rebuild`) with constant-time HMAC-SHA256 verification, quota-saving event filtering (`published`/`deleted`/`unpublished`/`edited` non-draft only — no double-builds), instant Edge cache purge (< 1s), Deploy Hook SSG rebuilds (~35s), 60s ETag `304` Edge caching (`/api/releases`), and deleted-release-safe `localStorage` SWR recovery.
- **Clean Equal-Footing Download UX (WCAG 2.1 AA)**: Auto-selected OS tabs (GNU/Linux, Windows, macOS) letting users freely choose any installer format without prescriptive "Recommended" prompts, un-truncated file sizes & full readable filenames on mobile, `>= 4.5:1` contrast, `44px` mobile touch targets, Quiet Chrome buttons, official OS & distro SVG logos, mobile-safe collapsible SHA-256/GPG verification commands, and responsive XSS-safe GFM release notes.
- **SPA-Like Instant Navigation (`<ClientRouter />`)**: Built-in Astro 7 View Transitions (`<ClientRouter fallback="swap" />`) combined with hover prefetching and persisted `<Footer />` / `<BackToTop />` chrome for fast, low-bandwidth route switches with zero third-party SPA frameworks.
- **Mobile-First Responsive UX & Frameless Menu Overlay**: ArcaneChat-inspired centered mobile hero with side-by-side dual CTA pills, frameless 3-line hamburger trigger (`44×44px` tap target), fractional-DPR seam-free SVG wave dividers, zero-layout-shift (`CLS = 0`) floating menu overlay, and zero AI-slop eyebrow kickers or `transition-all` overhead.
- **Laptop App Showcase**: Compact, responsive Laptop hardware mockup straddling the hero wave curve, sliding smoothly across 3 real Typing FreeX WebP screens (Quote, Time 30s, Tech TypeScript) with zero framework JS on `/`.
- **Deep Tree-Shaking & Modern Performance**: Vite 8 (Rolldown) ESM tree-shaking (`es2022`), DaisyUI v5 selective component `include` (`button, checkbox, select, table`), Lightning CSS minification, `inlineStylesheets: 'auto'`, and 60 FPS scroll optimizations.
- **Official Trakteer Support (`https://trakteer.id/gnurendang`)**: Crisp lossless WebP Trakteer QR card (`2.2 KiB`) + direct support CTA.
- **Optional Anonymous Telemetry (Cloudflare Pages / Netlify Functions + Neon PostgreSQL)**: Cookieless, zero-PII daily aggregate counters for page views, Trakteer clicks, and downloads by OS/format (`functions/api/metrics.ts`, `netlify/functions/metrics.ts`).
- **One-Command `pnpm dev` & Podman / Docker Local Dev**: Built-in `predev` auto-install hook (`scripts/ensure-deps.mjs`), isolated `compose.yaml` + `.containerignore`, and SPDX `AGPL-3.0-only` license auditing.

## Quick Start (Native pnpm)

Requires **Node.js >= 22.23.4** (Node 24 recommended) and **pnpm**.

```bash
corepack enable
pnpm dev    # Automatically runs `pnpm install` if needed, then starts http://localhost:4321
```

## Quick Start (Podman or Docker)

```bash
podman compose up
# Or with Docker:
docker compose up
```

See [`docs/CONTAINER_DEV.md`](docs/CONTAINER_DEV.md) for full container troubleshooting and fallback commands.

## Verification Commands

```bash
pnpm check          # Astro & TypeScript strict diagnostics
pnpm test           # Unit tests (GFM renderer, classifier, SWR, deleted-release sync, webhook HMAC-SHA256, SEO JSON-LD, metrics)
pnpm license:check  # Audit SPDX AGPL-3.0-only headers
pnpm build          # Production static build -> dist/ (including sitemap-index.xml)
```

## Documentation

- [`docs/EVENT_DRIVEN_RELEASES.md`](docs/EVENT_DRIVEN_RELEASES.md) — **Signed GitHub Webhook → `/api/rebuild` Gatekeeper → Cloudflare Pages Deploy Hook**, Edge cache purge, deleted-release recovery & optional GitHub Actions template
- [`docs/SEO.md`](docs/SEO.md) — **Astro 7 SEO**, canonical consolidation (`typing-freex.unix.my.id` vs `pages.dev`), `@astrojs/sitemap`, JSON-LD & Search Console submission
- [`docs/DEPLOYMENT.md`](docs/DEPLOYMENT.md) — Step-by-step **`GITHUB_TOKEN`**, **`GITHUB_WEBHOOK_SECRET`**, **`CF_DEPLOY_HOOK_URL`** setup & deploying to Cloudflare Pages, Netlify, Vercel
- [`docs/TELEMETRY_NEON.md`](docs/TELEMETRY_NEON.md) — Setup **Cloudflare Pages / Netlify Functions + Neon PostgreSQL** anonymous counters & ready-to-copy SQL reports
- [`docs/DESIGN_SYSTEM.md`](docs/DESIGN_SYSTEM.md) — Locked Obsidian–Cobalt palette, WCAG 2.1 AA `/download` standards, mobile responsive rhythm, seam-free 1:1 wave geometry, Laptop carousel & 2026 Anti-AI-Slop rules
- [`docs/CONTAINER_DEV.md`](docs/CONTAINER_DEV.md) — Podman/Docker container guide, `podman.sock` fixes & socketless alternatives
- [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) — Modular structure, SEO layer, 4-layer event-driven release sync, `<ClientRouter />` SPA lifecycle, deep tree-shaking & `vite.config.ts` SSOT
- [`docs/DONATIONS.md`](docs/DONATIONS.md) — Updating the official Trakteer QR (lossless WebP) and donation link
- [`docs/LICENSE_HEADERS.md`](docs/LICENSE_HEADERS.md) — Managing SPDX AGPL-3.0-only headers with `google/addlicense`
- [`AGENTS.md`](AGENTS.md) — Universal AI agent engineering & quality rules

## License

Licensed under the **GNU Affero General Public License v3.0 (`AGPL-3.0-only`)**. See [`LICENSE`](LICENSE).
