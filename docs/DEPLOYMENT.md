# Deployment & `GITHUB_TOKEN` Guide

Because `astro.config.ts` uses `output: 'static'`, the compiled `dist/` directory deploys cleanly to Netlify, Vercel, Cloudflare Pages, or GitHub Pages.

---

## 1. Raising GitHub Releases API Rate Limit (`GITHUB_TOKEN`: 60 → 5,000 req/hour)

During `pnpm build`, `src/pages/download.astro` fetches official release metadata from the GitHub Releases API (`gnurendang/typing-freex`).
- **Without a token**: GitHub limits shared CI/build IPs to **60 requests/hour** (which can trigger HTTP `403` during frequent deploys).
- **With a read-only `GITHUB_TOKEN`**: Your limit jumps to **5,000 requests/hour** with zero cost.

### How to Create a Safe Read-Only GitHub Token (Fine-Grained PAT)
1. Log in to GitHub → **Settings** → **Developer settings** → **Personal access tokens** → **Fine-grained tokens**.
2. Click **Generate new token**.
3. **Token name**: `typing-freex-website-build`
4. **Expiration**: e.g. 90 days or 1 year (set a reminder to rotate).
5. **Repository access**: Select **Public Repositories (read-only)** — no write permissions are needed!
6. Click **Generate token** and copy the token (starts with `github_pat_...`).

> **Security Note:** `GITHUB_TOKEN` is used **only at build time on the server** (`process.env.GITHUB_TOKEN`) and is **never** bundled into client-side JavaScript.

---

## 2. Deploy on Netlify (Recommended for Neon Telemetry)

1. Connect your repository in the **Netlify Dashboard**.
2. `netlify.toml` automatically sets `NODE_VERSION = "24"`, `command = "pnpm build"`, `publish = "dist"`, `[functions]`, and hardened security headers.
3. Add Environment Variables under **Project configuration** → **Environment variables**:
   - `GITHUB_TOKEN` = `github_pat_...` *(Scopes: Builds)*
   - `DATABASE_URL` = `postgresql://...` *(Optional — see [`docs/TELEMETRY_NEON.md`](TELEMETRY_NEON.md) for anonymous Neon PostgreSQL counters)*
4. Click **Deploy site**.

---

## 3. Deploy on Vercel

1. Import the repository in Vercel (`vercel.json` auto-configures Astro, `cleanUrls`, and security headers).
2. Under **Settings** → **Environment Variables**, add:
   - `GITHUB_TOKEN` = `github_pat_...`
3. Build command: `pnpm build`, Output directory: `dist`.

---

## 4. Deploy on Cloudflare Pages / GitHub Pages

- **Build command**: `pnpm build`
- **Build output directory**: `dist`
- **Node.js version**: `24` (matches `.node-version`)
- Add `GITHUB_TOKEN` as a build environment variable / GitHub Actions secret.
- Update `site` in `astro.config.ts` to match your custom production domain.

---

## 5. Using `GITHUB_TOKEN` Locally

Copy `.env.example` to `.env` (already gitignored) and paste your token:

```bash
cp .env.example .env
# Edit .env and set GITHUB_TOKEN=github_pat_...
pnpm dev
```
