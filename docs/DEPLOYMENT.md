# Deployment & `GITHUB_TOKEN` Guide

Because `astro.config.ts` uses `output: 'static'`, the compiled `dist/` directory deploys cleanly to **Cloudflare Pages**, **Netlify**, **Vercel**, or **GitHub Pages**.

- **Primary Canonical Domain:** `https://typing-freex.unix.my.id`
- **Cloudflare Pages Mirror:** `https://typing-freex.pages.dev` (see [`docs/SEO.md`](SEO.md) for canonical consolidation & optional 301 redirect)

---

## 1. Raising GitHub Releases API Rate Limit (`GITHUB_TOKEN`: 60 → 5,000 req/hour)

`GITHUB_TOKEN` is used in **two places** (strictly server-side, never exposed to browsers):
1. During `pnpm build` in `src/pages/download.astro` (static HTML pre-rendering).
2. At runtime inside `functions/api/releases.ts` / `netlify/functions/releases.ts` (edge-cached `/api/releases` proxy).

- **Without a token**: GitHub limits shared CI/edge IPs to **60 requests/hour**.
- **With a read-only `GITHUB_TOKEN`**: Your limit jumps to **5,000 requests/hour** with zero cost.

### How to Create a Safe Read-Only GitHub Token (Fine-Grained PAT)
1. Log in to GitHub → **Settings** → **Developer settings** → **Personal access tokens** → **Fine-grained tokens**.
2. Click **Generate new token** (name: `typing-freex-website-build`).
3. **Repository access**: Select **Public Repositories (read-only)**.
4. Leave **Permissions** completely blank (*"No account permissions added yet"*).
5. Click **Generate token** and copy the token (`github_pat_...`).

---

## 2. Deploy on Cloudflare Pages (Recommended — Free, Unlimited Bandwidth, Zero Badge)

1. Open **Cloudflare Dashboard** → **Workers & Pages** → **Create** → **Pages** → **Connect to Git**.
2. Select your GitHub repository (`gnurendang/typing-freex-web`).
3. Build settings:
   - **Framework preset**: `Astro`
   - **Build command**: `pnpm build`
   - **Build output directory**: `dist`
4. Add **Environment variables** (**Settings → Environment variables → Production**):
   - `NODE_VERSION` = `24`
   - `GITHUB_TOKEN` = `github_pat_...` *(Encrypt/Secret — powers build-time SSG & runtime `functions/api/releases.ts`)*
   - `GITHUB_WEBHOOK_SECRET` = `<random 64-char hex>` *(Encrypt/Secret — verifies GitHub HMAC-SHA256 on `POST /api/rebuild`)*
   - `CF_DEPLOY_HOOK_URL` = `https://api.cloudflare.com/client/v4/pages/webhooks/deploy_hooks/<id>` *(Encrypt/Secret — triggered by `functions/api/rebuild.ts` on published/deleted/unpublished/edited releases)*
   - `DATABASE_URL` = `postgresql://...` *(Optional Secret — powers `functions/api/metrics.ts` with Neon PostgreSQL; see [`docs/TELEMETRY_NEON.md`](TELEMETRY_NEON.md))*
5. Attach your custom domain `typing-freex.unix.my.id` under **Custom domains** and follow [`docs/SEO.md`](SEO.md) to submit `sitemap-index.xml` to Google Search Console & Bing Webmaster Tools.
6. `public/_headers` automatically applies CSP and security headers on Cloudflare Pages.
7. **Enable Event-Driven Auto-Rebuild on Release Publish & Delete**: Follow [`docs/EVENT_DRIVEN_RELEASES.md`](EVENT_DRIVEN_RELEASES.md) to wire `gnurendang/typing-freex` to `https://typing-freex.unix.my.id/api/rebuild`.

---

## 3. Deploy on Netlify

1. Connect your repository in the **Netlify Dashboard**.
2. `netlify.toml` sets `NODE_VERSION = "24"`, `command = "pnpm build"`, `publish = "dist"`, `[functions]`, and security headers.
3. Add Environment Variables under **Project configuration → Environment variables**:
   - `GITHUB_TOKEN` = `github_pat_...`
   - `DATABASE_URL` = `postgresql://...` *(Optional — powers `netlify/functions/metrics.ts` with Neon PostgreSQL)*

---

## 4. Deploy on Vercel

1. Import the repository in Vercel (`vercel.json` auto-configures Astro, `cleanUrls`, and security headers).
2. Under **Settings → Environment Variables**, add `GITHUB_TOKEN` = `github_pat_...`.
3. Build command: `pnpm build`, Output directory: `dist`.

---

## 5. Using `GITHUB_TOKEN` Locally

```bash
cp .env.example .env
# Edit .env and set GITHUB_TOKEN=github_pat_...
pnpm dev
```
