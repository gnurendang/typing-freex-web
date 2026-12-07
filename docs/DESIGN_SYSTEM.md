# Design System & Anti-AI-Slop Invariants (`docs/DESIGN_SYSTEM.md`)

This document locks the visual identity, mobile responsive rhythm, professional download portal standards, wave geometry, carousel behavior, Trakteer donation presentation, and **2026 Anti-AI-Slop rules** of **Typing FreeX — Official Website** so future contributors and AI agents never introduce visual regressions or generic AI templates.

---

## 1. Signature Color Palette (Obsidian–Cobalt–Azure–Sky)

The website matches the native desktop aesthetic of Typing FreeX (dark obsidian workspace with crisp electric cobalt-blue active controls). **Never revert to purple/violet colors (`#7B1FA2`, `#5B3BE8`, Tailwind `indigo-*` or `purple-*`).**

| Token | Hex | Usage |
| :--- | :--- | :--- |
| `--color-brand-obsidian` | `#0b1220` | Hero & Footer gradient start |
| `--color-brand-cobalt` | `#133b7c` | Hero & Footer gradient midpoint, hover text on white surfaces |
| `--color-brand-azure` | `#1d7bf2` | Primary accent, links, active tabs, hover CTA accent |
| `--color-brand-sky` | `#0ea5e9` | Feature icon badge & Back-to-Top gradient highlight |
| `--color-canvas-outer` | `#edf3fa` | Outer desktop viewport background |
| `--color-surface-card` | `#f7f9fc` | Feature cards |
| `--color-ink-heading` | `#0f172a` | Primary headings |
| `--color-ink-body` | `#475569` | Body copy |
| Trakteer Accent | `#be1e2d` | Used **exclusively** for the Trakteer CTA button to harmonize with the red Trakteer QR code (`6.2:1` white-text contrast) |

---

## 2. 1:1 Organic SVG Wave Geometry & Android Fractional-DPR Seam Guard (`WaveDivider.astro`)

All three SVG wave transitions use mathematically C1-smooth cubic Bézier curves modeled 1:1 after the asymmetric organic wave silhouette:
- **`hero-bottom`** (`viewBox="0 0 1440 240"`): Deep rounded left belly (`x≈22%`, `y=228`), pronounced center crest (`x≈53%`, `y=78`), gentle right valley (`x≈77%`, `y=146`), sweeping upward behind the desktop showcase on the right edge.
- **`subpage-bottom`** (`viewBox="0 0 1440 190"`): Asymmetric deep left belly sweeping cleanly up into the top-right corner.
- **`footer-top`** (`viewBox="0 0 1440 220"`): Exact inverted silhouette with a tall left dome (`x≈21%`, `y=16`), deep center trough (`x≈51%`, `y=152`), and softer right dome (`x≈75%`, `y=86`).

**Rules:**
- Never flatten, simplify, or replace `WaveDivider.astro` paths with generic symmetric sine waves.
- **Android Fractional-DPR Seam Guard:** Always retain `-mb-[2px]` + `<div class="-mt-[1px] h-[2px] w-full bg-white"></div>` on `hero-bottom` / `subpage-bottom` (and `-mt-[2px]` + `<div class="-mb-[1px] h-[2px] w-full bg-white"></div>` on `footer-top`) so fractional-DPR Android screens (`2.625×`, `2.75×`, `3.0×`) never show a 1px blue sub-pixel hairline beneath the wave.

---

## 3. Mobile Portrait Rhythm & Frameless Floating Navbar (`Navbar.astro`, `Hero.astro`)

- **Frameless Hamburger Button (`#tfx-nav-toggle`)**: Zero border outline and zero card/box background—just three crisp, thin white lines (`stroke-width="1.8"`, `h-6 w-6`) inside an invisible `44×44px` (`h-11 w-11 -mr-2`) accessible tap target, matching ArcaneChat's clean mobile header.
- **Out-of-Flow Floating Menu Overlay (`CLS = 0`)**: `#tfx-mobile-menu` MUST remain `absolute inset-x-4 top-full z-50` paired with a flat translucent click-away scrim (`#tfx-nav-backdrop`, `fixed inset-0 z-40 bg-slate-950/35`, zero `backdrop-blur` for 60 FPS mobile rendering). Opening the menu must **never** expand `<header>` or push hero/subpage elements downward.
- **Stacking Context Guard**: Never add `contain: layout` to `.brand-gradient-bg` in `src/styles/global.css`, as it traps `position: fixed` scrims inside `SubpageHeader`. Keep explicit `z-40` on `Hero` and `SubpageHeader` wrappers and `z-50` on `<header>`.
- **Centered Mobile Hero Rhythm (`< lg`)**: On mobile/tablet portrait screens, center the hero headline, subtitle, and side-by-side dual pill CTAs (`Download` + `Read More`, `.pill-outline-btn` `min-width: 8.25rem` on mobile so both pills stay on one row even at 360px width), switching back to the 2-column left-aligned split at `lg:`.

---

## 4. Desktop Hero Slide Carousel (`HeroCarousel.astro`)

- Displays **3 real Typing FreeX WebP screens** (`typing-freex-quote.webp`, `typing-freex-time.webp`, `typing-freex-tech.webp`), each normalized to `1440×867` (`1440w`) and `840×506` (`840w`) for zero CLS.
- Uses a compact responsive **Laptop hardware frame** straddling the hero wave without synthetic macOS traffic-light bars.
- Slides horizontally via GPU-composited `translate3d`, auto-advances every `4200ms`, pauses on hover/focus, cleans up timers on `astro:before-swap`, and respects `prefers-reduced-motion: reduce`.

---

## 5. Professional Download Portal & WCAG 2.1 AA Standards (`/download`)

- **Neutral, Equal-Footing User Choice (No "Recommended" Banners or Labels)**: Do **not** render "Recommended" cards, strips, or labels dictating a single format to users. Pre-select the visitor's OS tab automatically (`GNU/Linux`, `Windows`, `macOS`) and present all installer formats equally in Quiet Chrome (`border-slate-300 bg-white text-slate-800 hover:border-[#1d7bf2] hover:bg-[#1d7bf2] hover:text-white`).
- **Never Expose Raw GitHub Download Counters**: Do **not** render raw per-file or aggregate GitHub API hit counts (`1 downloads`, `2 downloads`, `11 downloads`) or raw total file counts (`10 files`) in public `/download` UI. Show clean metadata instead (`Released Dec 7, 2026 · Stable · GNU AGPL-3.0`).
- **Deduplicate Version Tags**: Only render `tagName` beside the release title if `!title.includes(tagName)`.
- **Un-Truncated File Sizes & Full Filenames**: Always place `{asset.sizeFormatted}` (`87.5 MiB`, `11.7 MiB`, `10.9 MiB`) with `shrink-0` in the format/architecture header row—NEVER inside a `truncate` container alongside `{asset.name}`. Render `{asset.name}` on its own `break-all` line so mobile users can read the complete filename and size without ellipsis clipping.
- **WCAG 2.1 AA Contrast & Mobile Touch Targets**:
  - Never use `text-slate-400` (`2.56:1`, fails WCAG AA) for readable text on white backgrounds; use `text-slate-500` (`4.76:1`) minimum and `text-slate-600` (`7.58:1`) for key metadata.
  - Keep all interactive mobile buttons and OS tabs at `min-h-[44px]` with visible `focus-visible` outlines and unique `aria-label` descriptions on every Download link.

---

## 6. Zero GitHub Clutter Outside Footer

- **Do NOT** place GitHub repository, releases, or issues links—or repetitive `GitHub` / `gnurendang/typing-freex` strings—in Hero, Features, FAQ, Donate, Privacy, or `/download` UI chrome.
- **Footer (`src/components/layout/Footer.astro`)** is the **sole official home** for Source Code, Releases, Issue Tracker, and GitHub icon links.

---

## 7. Mandatory 2026 Anti-AI-Slop & Motion Hygiene Rules

Every page and component MUST obey these concrete craft rules:
1. **NO Pre-Heading Eyebrow Kickers**: Start sections directly with `<h1>` or `<h2>`—never perch colored micro-labels (`App Features`, `Help`, `Donate`, `Downloads`) above section titles.
2. **NO Decorative Status Dots or Fake Telemetry Bars**: Never render `● Status: ...` bars or glowing green dots on non-monitoring pages (including `/download`).
3. **NO Pill-Badge Soup**: Never stack decorative pill badges above headings (`Official Release Feed Connected`, `SHA256 · GPG · SLSA`, etc.). Use clean typography and whitespace hierarchy instead.
4. **Explicit CSS Transitions Only (No `transition-all`)**: Always specify exact transition properties (`transition-colors`, `transition-transform`, `transition-[opacity,transform]`, `transition-[width,background-color]`)—never `transition-all`.
5. **Quiet Chrome (DaisyUI Blueprint Rule 12)**: Keep secondary actions (`Refresh`, `Check Again`, `Copy`, installer rows) neutral (`btn-ghost` or `border-slate-300 bg-white`).
6. **NO Card-in-Card Nesting**: Avoid wrapping lists, empty states, or verification commands inside nested bordered boxes. Prefer horizontal hairline dividers (`border-slate-200`, `divide-y`), clean multi-column typographic grids, and collapsible `<details>` disclosures.
7. **Lossless WebP for QR Codes**: Always encode QR codes (such as `public/images/trakteer-qr.webp`) with `lossless=True` so QR modules stay razor-sharp for every mobile camera.
