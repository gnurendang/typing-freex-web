# Design System & Anti-AI-Slop Invariants (`docs/DESIGN_SYSTEM.md`)

This document locks the visual identity, wave geometry, carousel behavior, Trakteer donation presentation, and **2026 Anti-AI-Slop rules** of **Typing FreeX — Official Website** so future contributors and AI agents never introduce visual regressions or generic AI templates.

---

## 1. Signature Color Palette (Obsidian–Cobalt–Azure–Sky)

The website matches the native desktop aesthetic of Typing FreeX (dark obsidian workspace with crisp electric cobalt-blue active controls). **Never revert to purple/violet colors (`#7B1FA2`, `#5B3BE8`, Tailwind `indigo-*` or `purple-*`).**

| Token | Hex | Usage |
| :--- | :--- | :--- |
| `--color-brand-obsidian` | `#0b1220` | Hero & Footer gradient start |
| `--color-brand-cobalt` | `#133b7c` | Hero & Footer gradient midpoint, hover text on white surfaces |
| `--color-brand-azure` | `#1d7bf2` | Primary accent, links, active tabs, primary Download CTA |
| `--color-brand-sky` | `#0ea5e9` | Feature icon badge & Back-to-Top gradient highlight |
| `--color-canvas-outer` | `#edf3fa` | Outer desktop viewport background |
| `--color-surface-card` | `#f7f9fc` | Feature cards |
| `--color-ink-heading` | `#0f172a` | Primary headings |
| `--color-ink-body` | `#475569` | Body copy |
| Trakteer Accent | `#be1e2d` | Used **exclusively** for the Trakteer CTA button to harmonize with the red Trakteer QR code (`6.2:1` white-text contrast) |

---

## 2. 1:1 Organic SVG Wave Geometry (`WaveDivider.astro`)

All three SVG wave transitions use mathematically C1-smooth cubic Bézier curves modeled 1:1 after the asymmetric organic wave silhouette:
- **`hero-bottom`** (`viewBox="0 0 1440 240"`): Deep rounded left belly (`x≈22%`, `y=228`), pronounced center crest (`x≈53%`, `y=78`), gentle right valley (`x≈77%`, `y=146`), sweeping upward behind the desktop showcase on the right edge.
- **`subpage-bottom`** (`viewBox="0 0 1440 190"`): Asymmetric deep left belly sweeping cleanly up into the top-right corner.
- **`footer-top`** (`viewBox="0 0 1440 220"`): Exact inverted silhouette with a tall left dome (`x≈21%`, `y=16`), deep center trough (`x≈51%`, `y=152`), and softer right dome (`x≈75%`, `y=86`).

**Rule:** Never flatten, simplify, or replace `WaveDivider.astro` paths with generic symmetric sine waves.

---

## 3. Desktop Hero Slide Carousel (`HeroCarousel.astro`)

- Displays **3 real Typing FreeX WebP screens** (`typing-freex-quote.webp`, `typing-freex-time.webp`, `typing-freex-tech.webp`), each normalized to `1440×867` (`1440w`) and `840×506` (`840w`) for zero CLS.
- Uses a **frameless obsidian bezel** without a synthetic macOS traffic-light bar (since the application screenshots already include Typing FreeX's native window titlebar).
- Slides horizontally via GPU-composited `translate3d`, auto-advances every `4200ms`, pauses on hover/focus, supports manual dot selection, and respects `prefers-reduced-motion: reduce`.

---

## 4. Zero GitHub Clutter Outside Footer

- **Do NOT** place GitHub repository, releases, or issues links—or repetitive `GitHub` / `gnurendang/typing-freex` strings—in Hero, Features, FAQ, Donate, Privacy, or `/download` UI chrome.
- **Footer (`src/components/layout/Footer.astro`)** is the **sole official home** for Source Code, Releases, Issue Tracker, and GitHub icon links.

---

## 5. Mandatory 2026 Anti-AI-Slop Rules

Every page and component MUST obey these concrete craft rules:
1. **NO Decorative Status Dots or Fake Telemetry Bars**: Never render `● Status: ...` bars or glowing green dots on non-monitoring pages (including `/download`).
2. **NO Pill-Badge Soup**: Never stack decorative pill badges above headings (`Official Release Feed Connected`, `SHA256 · GPG · SLSA`, etc.). Use clean typography and whitespace hierarchy instead.
3. **Quiet Chrome (DaisyUI Blueprint Rule 12)**: Keep secondary actions (`Refresh`, `Check Again`, `Copy`, non-recommended downloads) neutral (`btn-ghost` or `border-slate-300 bg-white`). Reserve bold accent fills strictly for the single primary CTA per view.
4. **NO Card-in-Card Nesting**: Avoid wrapping lists, empty states, or verification commands inside nested bordered boxes. Prefer horizontal hairline dividers (`border-slate-200`, `divide-y`), clean multi-column typographic grids, and collapsible `<details>` disclosures.
5. **Lossless WebP for QR Codes**: Always encode QR codes (such as `public/images/trakteer-qr.webp`) with `lossless=True` so QR modules stay razor-sharp for every mobile camera.
