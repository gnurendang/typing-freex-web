# Universal AI Agent Engineering Rules (`AGENTS.md`)

This file is the **Single Source of Truth (SSOT)** for every AI coding assistant (Cursor, GitHub Copilot, Antigravity IDE, Claude Code, Codex, Gemini, Windsurf, Aider) working on **Typing FreeX — Official Website**.

## 1. Zero-Hallucination & Verification Mandate
- **Never guess, assume, or fabricate** package versions, API responses, CLI flags, release tags, or download URLs.
- Always verify latest documentation, peerDependencies, and upstream API schemas from official sources before changing dependencies or integrations.
- Never invent fake GitHub releases, fake checksums, fake download counts, or fake donation links.

## 2. Non-Negotiable Visual, Copy & Anti-AI-Slop Invariants (Read `docs/DESIGN_SYSTEM.md`)
- **GNU Free Software Terminology**: Always refer to Typing FreeX as **free software** (respecting the four essential freedoms under GNU AGPL-3.0-only) — never reduce it to merely "open-source".
- **Theme Lock (Obsidian–Cobalt–Azure–Sky)**: Use `#0b1220`, `#133b7c`, `#1d7bf2`, `#0ea5e9` (`src/styles/global.css`), plus `#be1e2d` exclusively for the Trakteer donation CTA. **NEVER** reintroduce purple/violet (`#7b1fa2`, `#5b3be8`, `indigo-*`, `purple-*`).
- **Wave Geometry & Android Seam-Cap Lock**: Keep the C1-smooth asymmetric Bézier curves AND the 2px white seam-cap strips (`-mb-[2px]` / `-mt-[2px]` + `h-[2px] bg-white`) in `src/components/layout/WaveDivider.astro` intact so Android fractional-DPR screens never bleed a 1px blue hairline.
- **Frameless Mobile Hamburger & Zero-Shift Floating Overlay**: Keep `#tfx-nav-toggle` frameless (no border/card box, 44×44px invisible tap target) and keep `#tfx-mobile-menu` out-of-flow (`absolute inset-x-4 top-full z-50`) with a flat `#tfx-nav-backdrop` scrim (no `backdrop-blur`). **NEVER** put `#tfx-mobile-menu` in normal document flow and **NEVER** add `contain: layout` to `.brand-gradient-bg` (it traps `position: fixed` scrims inside `SubpageHeader`).
- **Professional & WCAG 2.1 AA `/download` Presentation**: NEVER display "Recommended" banners/labels (let users freely choose any installer format on equal footing), NEVER display raw GitHub download counters (`1 downloads`, `11 downloads`) or duplicate release tags (`Typing FreeX v0.1.2 v0.1.2`), NEVER place `asset.sizeFormatted` inside a `truncate` container with `asset.name`, NEVER use `text-slate-400` for readable text on white surfaces (use `text-slate-500` / `text-slate-600` for WCAG AA `>= 4.5:1`), and keep mobile buttons/tabs `>= 44px` tall with unique `aria-label` attributes.
- **Laptop Hero Carousel Lock**: Keep `src/components/home/HeroCarousel.astro` as a compact, responsive Laptop hardware frame straddling the middle of the hero wave, cycling through the 3 real WebP app screens.
- **Zero GitHub Clutter Outside Footer**: NEVER add GitHub navigation links or repetitive `GitHub` / `gnurendang/typing-freex` text to Hero, Features, FAQ, Donate, Privacy, or `/download` UI text. GitHub links belong **exclusively in `src/components/layout/Footer.astro`**.
- **Strict 2026 Anti-AI-Slop & Motion Ban**:
  - NEVER perch pre-heading eyebrow kickers (`App Features`, `Help`, `Donate`, `Downloads`, `Privacy`, `Error 404`) above `<h1>`/`<h2>`.
  - NEVER use `transition-all` / `transition: all`; name explicit CSS properties (`transition-colors`, `transition-[opacity,transform]`, etc.).
  - NEVER add decorative colored status dots or fake telemetry bars (`● Status: ...`).
  - NEVER add decorative pill badges above headings (`Official Release Feed Connected`, `SHA256 · GPG · SLSA`).
  - Follow **DaisyUI Blueprint Quiet Chrome**: keep secondary actions and equal-footing installer rows neutral (`btn-ghost` or `border-slate-300 bg-white`).
  - NEVER nest bordered cards inside bordered cards; use hairline dividers and collapsible `<details>` disclosures.
  - Keep `public/images/trakteer-qr.webp` encoded as **lossless WebP**.

## 3. SEO, SPA Navigation (`<ClientRouter />`), Event-Driven Rebuilds & UNIX Modularity
- **Canonical Domain & Astro 7 SEO (`docs/SEO.md`)**:
  - Keep `site: 'https://typing-freex.unix.my.id'` in `astro.config.ts` and `SITE.url` in `src/config/site.ts`.
  - Keep `@astrojs/sitemap` configured with `/404` excluded, `public/robots.txt` pointing to `https://typing-freex.unix.my.id/sitemap-index.xml`, `SeoHead.astro` emitting absolute `og:image` URLs, `/404` marked `noindex={true}`, and all JSON-LD serialized strictly via `serializeJsonLd()` (`src/lib/seo/jsonld.ts`).
- **Mandatory `<ClientRouter />` Script Lifecycle**: `BaseLayout.astro` enables `<ClientRouter fallback="swap" />` from `'astro:transitions'`. Every `<script>` block in `.astro` files MUST initialize inside `document.addEventListener('astro:page-load', init)` and tear down global listeners/intervals inside `document.addEventListener('astro:before-swap', cleanup)` via `AbortController`.
- **Instant Zero-Glitch `/download` & Event-Driven Auto-Rebuild Invariants (`docs/EVENT_DRIVEN_RELEASES.md`)**:
  - **NEVER** revert `ReleaseExplorer.svelte` to an unconditional blocking `refreshLive()` on `onMount()`, and **ALWAYS** auto-advance `selectedTag` to newly published releases (via `userPickedVersion`) AND reset `selectedTag` immediately if the viewed release is deleted or all releases become empty.
  - Keep `CLIENT_FRESH_TTL_MS = 60_000` and edge `ISOLATE_TTL_MS = 60_000` (with 0-cost ETag `304`), `isResultNewer()` using `fetchedAt` as the primary truth clock (so deleted/unpublished releases and empty lists always supersede stale caches), and `loadFallbackSnapshot()` wired in `src/pages/download.astro`.
  - Keep `functions/api/rebuild.ts` (`POST /api/rebuild`) protected with constant-time Web Crypto HMAC-SHA256 (`verifyGitHubSignature()`), strict event filtering (`evaluateReleaseWebhook()` — ignoring `released`/`created`/drafts to protect Cloudflare Pages build quota), and immediate `/api/releases` Edge + isolate cache purge before calling `CF_DEPLOY_HOOK_URL`.
- **DaisyUI v5 Tree-Shaking**: Keep `@plugin "daisyui" { themes: light --default; include: button, checkbox, select, table; logs: false; }` in `src/styles/global.css`.
- **Astro Prefetch & ES2022**: Keep `prefetch: { prefetchAll: true, defaultStrategy: 'hover' }`, `build.inlineStylesheets: 'auto'`, and `vite.build.target: 'es2022'`.
- **Strict `pnpm` Peer Dependencies & SSOT `vite.config.ts`**: Keep `vite@^8.4.1` declared explicitly in `package.json`, with `vite.config.ts` imported as SSOT by `astro.config.ts`.
- **Zero-JS by default**: Keep static UI in `.astro` and Svelte 5 Runes exclusively on `/download`.
- **Full English syntax**: All code identifiers, comments, commit messages, and technical symbols must be clean, idiomatic English.

## 4. Security, Privacy & Data Integrity
- Every download URL rendered on `/download` (whether from SSG, `releases-snapshot.json`, `/api/releases`, or live fallback) MUST pass `isTrustedDownloadUrl()` (`https://github.com/gnurendang/typing-freex/releases/download/`).
- Every release note body MUST be rendered through `renderSafeReleaseNotes()` (`src/lib/github/markdown.ts`, full HTML-escaping GFM renderer). Never pass raw untrusted HTML into `{@html}`.
- `GITHUB_TOKEN`, `GITHUB_WEBHOOK_SECRET`, and `CF_DEPLOY_HOOK_URL` must remain strictly server-side (`download.astro`, `functions/api/*`, `netlify/functions/*`) and never leak to client bundles or HTTP responses.
- `functions/api/metrics.ts` and `netlify/functions/metrics.ts` MUST validate all inputs via `validateMetricPayload()`, use parameterized Neon SQL templates, NEVER store IP addresses, User-Agent strings, or cookies, and ALWAYS return `204` cleanly when `DATABASE_URL` / `NETLIFY_DATABASE_URL` is unset.
- Client `beacon.ts` MUST respect `Do Not Track` and `Global Privacy Control`.
- Keep `ReleaseExplorer.svelte` resilient to `0` releases, `0` stable releases when `Pre-releases` is unchecked, deleted active versions, and HTTP `403`/`429` rate limits (never wiping already-rendered releases on manual Refresh error).

## 5. Mandatory License Headers (SPDX AGPL-3.0-only)
- Every source file (`.ts`, `.mjs`, `.css`, `.astro`, `.svelte`, `.sh`, `.yml`, `.yaml`, `.toml`, `.sql`) MUST include the canonical `SPDX-License-Identifier: AGPL-3.0-only` header.
- Run `pnpm license:check` before finishing any change.

## 6. Required Verification Gate Before Concluding Any Task
1. `pnpm install --frozen-lockfile` — zero unmet peer dependency warnings.
2. `pnpm check` (`astro check && tsc --noEmit`) — 0 errors, 0 warnings.
3. `pnpm test` — all unit tests in `tests/` pass.
4. `pnpm dev` — smoke-test dev server on port `4321` (`/` and `/download` return HTTP `200`).
5. `pnpm license:check` — 100% SPDX AGPL-3.0-only compliance.
6. `pnpm build` — clean static output in `dist/`.
7. Update relevant `docs/*.md` files whenever architecture, SEO, telemetry, deployment, or design rules change.
