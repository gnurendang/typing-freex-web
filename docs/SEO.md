# SEO & Domain Operations Guide (`docs/SEO.md`)

Typing FreeX's official website implements **Astro 7's official static SEO architecture** (`@astrojs/sitemap`, canonical consolidation, `robots.txt`, `site.webmanifest`, absolute Open Graph/Twitter cards, and Schema.org JSON-LD) with **zero runtime JavaScript overhead** and zero third-party SEO bloat.

---

## 1. Canonical Domain Consolidation (`typing-freex.unix.my.id` vs `typing-freex.pages.dev`)

- **Primary Canonical Origin:** `https://typing-freex.unix.my.id` (configured in `astro.config.ts` and `src/config/site.ts`).
- Every indexable page (`/`, `/download`, `/privacy`) emits `<link rel="canonical" href="https://typing-freex.unix.my.id/..." />` and absolute `og:url` / `og:image` URLs.
- Even when accessed via `https://typing-freex.pages.dev`, search engines read the canonical tag and consolidate 100% of search authority onto `typing-freex.unix.my.id` (preventing duplicate-content splitting).
- `/404` emits `<meta name="robots" content="noindex, nofollow" />`, omits `<link rel="canonical">`, and is excluded from the XML sitemap.

### Recommended Optional Cloudflare Redirect (`pages.dev` → `unix.my.id`)
For maximum SEO consolidation, add a single 301 redirect in **Cloudflare Dashboard → Account Home → Bulk Redirects** (or Redirect Rules on your zone):
- **Source URL:** `https://typing-freex.pages.dev/*`
- **Target URL:** `https://typing-freex.unix.my.id/$1`
- **Status Code:** `301` (Permanent Redirect)

---

## 2. Official Sitemap, `robots.txt` & Structured Data

- **XML Sitemap (`@astrojs/sitemap`)**: Auto-generated at build time into `dist/sitemap-index.xml` and `dist/sitemap-0.xml` (excluding `/404`). Advertised in both `<head>` (`<link rel="sitemap" href="/sitemap-index.xml" />`) and `public/robots.txt`.
- **Crawler Rules (`public/robots.txt`)**: Allows all static pages (`Allow: /`), disallows internal API endpoints (`Disallow: /api/`), and points crawlers to `https://typing-freex.unix.my.id/sitemap-index.xml`.
- **Schema.org JSON-LD (`src/lib/seo/jsonld.ts`, `src/components/layout/SeoHead.astro`)**:
  - **Home (`/`):** `WebSite` + `SoftwareApplication` (GNU AGPL-3.0-only, free `$0`, GNU/Linux/Windows/macOS, current version) + `FAQPage` (generated directly from `src/config/faq.ts`).
  - **Download (`/download`):** `SoftwareApplication` (live build version) + `BreadcrumbList`.
  - **Privacy (`/privacy`):** `BreadcrumbList`.
  - All JSON-LD is serialized via `serializeJsonLd()` (XSS-safe escaping of `<`, `>`, `&`).

---

## 3. Search Engine Submission Checklist (Post-Deploy)

1. **Verify Live Endpoints:**
   - `https://typing-freex.unix.my.id/robots.txt`
   - `https://typing-freex.unix.my.id/sitemap-index.xml`
   - `https://typing-freex.unix.my.id/site.webmanifest`
2. **Google Search Console (`https://search.google.com/search-console`):**
   - Add property `https://typing-freex.unix.my.id` (DNS TXT verification on `unix.my.id`).
   - Submit sitemap: `https://typing-freex.unix.my.id/sitemap-index.xml`.
   - Use **URL Inspection** to request initial indexing of `/` and `/download`.
3. **Bing Webmaster Tools (`https://www.bing.com/webmasters`):**
   - Import directly from Google Search Console (also feeds DuckDuckGo & Yahoo Search!) and submit `sitemap-index.xml`.
4. **Validate Rich Results:**
   - Test `https://typing-freex.unix.my.id/` and `https://typing-freex.unix.my.id/download` in Google's **Rich Results Test** (`https://search.google.com/test/rich-results`) to confirm zero JSON-LD warnings.
