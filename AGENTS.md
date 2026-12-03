# Universal AI Agent Engineering Rules (`AGENTS.md`)

This file is the **Single Source of Truth (SSOT)** for every AI coding assistant (Cursor, GitHub Copilot, Antigravity IDE, Claude Code, Codex, Gemini, Windsurf, Aider) working on **Typing FreeX — Official Website**.

## 1. Zero-Hallucination & Verification Mandate
- **Never guess, assume, or fabricate** package versions, API responses, CLI flags, release tags, or download URLs.
- Always verify latest documentation, peerDependencies, and upstream API schemas from official sources before changing dependencies or integrations.
- Never invent fake GitHub releases, fake checksums, fake download counts, or fake donation links.

## 2. Non-Negotiable Visual, Copy & Anti-AI-Slop Invariants (Read `docs/DESIGN_SYSTEM.md`)
- **GNU Free Software Terminology**: Always refer to Typing FreeX as **free software** (respecting the four essential freedoms under GNU AGPL-3.0-only) — never reduce it to merely "open-source".
- **Theme Lock (Obsidian–Cobalt–Azure–Sky)**: Use `#0b1220`, `#133b7c`, `#1d7bf2`, `#0ea5e9` (`src/styles/global.css`), plus `#be1e2d` exclusively for the Trakteer donation CTA. **NEVER** reintroduce purple/violet (`#7b1fa2`, `#5b3be8`, `indigo-*`, `purple-*`).
- **Wave Geometry Lock**: Keep the C1-smooth asymmetric Bézier curves in `src/components/layout/WaveDivider.astro` intact.
- **Laptop Hero Carousel Lock**: Keep `src/components/home/HeroCarousel.astro` as a compact, responsive Laptop hardware frame straddling the middle of the hero wave, cycling through the 3 real WebP app screens.
- **Zero GitHub Clutter Outside Footer**: NEVER add GitHub navigation links or repetitive `GitHub` / `gnurendang/typing-freex` text to Hero, Features, FAQ, Donate, Privacy, or `/download` UI text. GitHub links belong **exclusively in `src/components/layout/Footer.astro`**.
- **Strict 2026 Anti-AI-Slop Ban**:
  - NEVER add decorative colored status dots or fake telemetry bars (`● Status: ...`).
  - NEVER add decorative pill badges above headings (`Official Release Feed Connected`, `SHA256 · GPG · SLSA`).
  - Follow **DaisyUI Blueprint Quiet Chrome**: keep secondary buttons neutral and highlight only the single primary CTA per view.
  - NEVER nest bordered cards inside bordered cards; use hairline dividers and collapsible `<details>` disclosures.
  - Keep `public/images/trakteer-qr.webp` encoded as **lossless WebP**.

## 3. Performance, Tree-Shaking & UNIX Modularity
- **DaisyUI v5 Tree-Shaking**: Keep `@plugin "daisyui" { themes: light --default; include: button, checkbox, select, table; logs: false; }` in `src/styles/global.css`.
- **Astro Prefetch & ES2022**: Keep `prefetch: { prefetchAll: true, defaultStrategy: 'hover' }`, `build.inlineStylesheets: 'auto'`, and `vite.build.target: 'es2022'`.
- **Auto-Install `predev`**: Keep `scripts/ensure-deps.mjs` wired to `"predev"` in `package.json`.
- **Strict `pnpm` Peer Dependencies & SSOT `vite.config.ts`**: Keep `vite@^8.4.1` declared explicitly in `package.json`, with `vite.config.ts` imported as SSOT by `astro.config.ts`.
- **Zero-JS by default**: Keep static UI in `.astro` and Svelte 5 Runes exclusively on `/download`.
- **Full English syntax**: All code identifiers, comments, commit messages, and technical symbols must be clean, idiomatic English.

## 4. Security, Privacy & Data Integrity
- Every download URL rendered on `/download` MUST pass `isTrustedDownloadUrl()` (`https://github.com/gnurendang/typing-freex/releases/download/`).
- Every release note body MUST be rendered through `renderSafeReleaseNotes()` (`src/lib/github/markdown.ts`, full HTML-escaping GFM renderer). Never pass raw untrusted HTML into `{@html}`.
- `netlify/functions/metrics.ts` MUST validate all inputs via `validateMetricPayload()`, use parameterized Neon SQL templates, NEVER store IP addresses, User-Agent strings, or cookies, and ALWAYS return `204` cleanly when `NETLIFY_DATABASE_URL` / `DATABASE_URL` is unset.
- Client `beacon.ts` MUST respect `Do Not Track` and `Global Privacy Control`.
- Keep `ReleaseExplorer.svelte` resilient to `0` releases, `0` stable releases when `Pre-releases` is unchecked, and HTTP `403`/`429` rate limits.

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
7. Update relevant `docs/*.md` files whenever architecture, telemetry, deployment, or design rules change.
