# Event-Driven GitHub Releases & Multi-Tier Caching (`docs/EVENT_DRIVEN_RELEASES.md`)

Typing FreeX's `/download` page delivers **0ms instant first paint** with zero blocking `"Checking..."` spinners while staying automatically synchronized with **`gnurendang/typing-freex`** releases via a **4-layer event-driven architecture** (100% free on Cloudflare Pages + GitHub).

---

## 1. How the 4-Layer Architecture Works

1. **Layer 1 — Instant Static HTML (SSG) + Verified Snapshot Fallback (`download.astro`, `src/data/releases-snapshot.json`)**  
   During `pnpm build`, `download.astro` pre-renders the official release list directly into static HTML (`0ms` paint, works even without JavaScript). If the GitHub API is temporarily unreachable during a build, `loadFallbackSnapshot()` automatically supplies the verified committed snapshot so `/download` never bakes an error screen.
2. **Layer 2 — True Event-Driven Auto-Rebuild (GitHub Webhook → Cloudflare Pages Deploy Hook)**  
   Whenever you publish, edit, or delete a release in `gnurendang/typing-freex`, GitHub fires a single webhook `POST` directly to Cloudflare Pages' Deploy Hook, automatically rebuilding `typing-freex.pages.dev` (~35s) with the new static HTML baked in. Zero cron polling, zero wasted builds.
3. **Layer 3 — Cloudflare Edge-Cached `/api/releases` (`functions/api/releases.ts`)**  
   Serves normalized release JSON from Cloudflare's edge PoP using dual caching (`caches.default` + 5-minute in-isolate memory cache), server-side `GITHUB_TOKEN` (5,000 req/hr), conditional `If-None-Match` (ETag `304` = 0 rate-limit cost), and `Cache-Control: public, max-age=120, s-maxage=300, stale-while-revalidate=86400`.
4. **Layer 4 — Persistent `localStorage` SWR + Silent Revalidation (`client.ts`, `ReleaseExplorer.svelte`)**  
   Client cache persists across tabs (`15 min` fresh window, `7-day` offline fallback). Fresh SSG deploys always win over stale `localStorage` via `isResultNewer()`. Silent background revalidation runs **only** if active data is older than 15 minutes, never flashing `"Refreshing..."` or wiping valid rendered releases on network errors.

---

## 2. Two-Minute Setup: Native GitHub Webhook → Cloudflare Pages Deploy Hook

No GitHub Actions YAML or third-party service is required:

### Step A — Create a Deploy Hook in Cloudflare Pages
1. Open **Cloudflare Dashboard** → **Workers & Pages** → select **`typing-freex`**.
2. Go to **Settings** → **Builds & deployments** → **Deploy hooks** → **Add deploy hook**.
3. Fill in:
   - **Deploy hook name**: `github-release-event`
   - **Branch to build**: `main`
4. Click **Save** and copy the generated secret URL:
   ```text
   https://api.cloudflare.com/client/v4/pages/webhooks/deploy_hooks/<your-hook-id>
   ```
   *(Treat this URL like a secret token; never commit it to Git.)*

### Step B — Wire It to `gnurendang/typing-freex` Releases
1. Open your desktop app repository: **`https://github.com/gnurendang/typing-freex`**.
2. Go to **Settings** → **Webhooks** → **Add webhook**.
3. Configure:
   - **Payload URL**: Paste your Cloudflare Deploy Hook URL from Step A.
   - **Content type**: `application/json`
   - **Which events would you like to trigger this webhook?**: Select **Let me select individual events** → uncheck *Pushes* → check **ONLY `Releases`**.
   - **Active**: Checked.
4. Click **Add webhook**.

Done! The next time you publish or edit a release on `gnurendang/typing-freex`, Cloudflare Pages will automatically rebuild and publish the updated `/download` page in ~35 seconds.

---

## 3. Verifying Edge Caching in Production

Check the live `/api/releases` endpoint headers from your terminal:

```bash
curl -sI https://typing-freex.pages.dev/api/releases
```

Expected headers:
- `HTTP/2 200`
- `content-type: application/json; charset=utf-8`
- `cache-control: public, max-age=120, s-maxage=300, stale-while-revalidate=86400`
- `x-tfx-cache: HIT` (or `MISS` on the very first cold request, then `HIT` on subsequent requests)

Make sure `GITHUB_TOKEN` is configured in Cloudflare Pages **Settings → Environment variables (Production)** so both `pnpm build` and runtime `functions/api/releases.ts` use the 5,000 req/hr quota.
