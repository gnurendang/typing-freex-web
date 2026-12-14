# Event-Driven GitHub Releases & Multi-Tier Caching (`docs/EVENT_DRIVEN_RELEASES.md`)

Typing FreeX's `/download` page delivers **0ms instant first paint** with zero blocking `"Checking..."` spinners while automatically reflecting **both newly published releases AND deleted/unpublished releases** from **`gnurendang/typing-freex`** in **< 1 second at Cloudflare Edge** and **~35 seconds for full static SSG rebuilds**—without wasting Cloudflare Pages' 500 builds/month free quota.

---

## 1. How the 4-Layer Event-Driven Architecture Works

1. **Layer 1 — Instant Static HTML (SSG) + Verified Snapshot Fallback (`download.astro`, `src/data/releases-snapshot.json`)**  
   During `pnpm build`, `download.astro` pre-renders the official release list directly into static HTML (`0ms` paint, works even without JavaScript). If the GitHub API is temporarily unreachable during a build, `loadFallbackSnapshot()` supplies the verified committed snapshot so `/download` never bakes an error screen.
2. **Layer 2 — Quota-Saving Webhook Gatekeeper (`functions/api/rebuild.ts`, `src/lib/github/webhook.ts`)**  
   Instead of pointing GitHub's raw `Releases` webhook directly at a Cloudflare Deploy Hook (which fires 3–10 noisy events per release including duplicate `released` + `created` + draft edits), GitHub sends signed `POST` webhooks to **`https://typing-freex.unix.my.id/api/rebuild`**:
   - Verifies **`X-Hub-Signature-256`** via constant-time Web Crypto **HMAC-SHA256** (`GITHUB_WEBHOOK_SECRET`), rejecting unsigned/tampered payloads with `401` and oversized bodies (> 256 KiB) with `413`.
   - Filters events via `evaluateReleaseWebhook()`:
     - **Triggers 1 build**: `published` (non-draft), `deleted` (non-draft), `unpublished` (always, even though `draft: true`), `edited` (non-draft).
     - **Ignores cleanly (`200 OK { triggered: false }`)**: `ping`, non-`release` events, `created`, `released` (avoids the GitHub `published` + `released` double-build bug), `prereleased`, and all draft creations/edits/deletions.
   - **Immediately purges `/api/releases`** from Cloudflare Edge Cache (`caches.default.delete`) and in-isolate memory (`clearEdgeIsolateCache()`), then triggers `CF_DEPLOY_HOOK_URL` for a clean SSG rebuild.
3. **Layer 3 — Cloudflare Edge-Cached `/api/releases` (`functions/api/releases.ts`, `src/lib/github/edge-cache.ts`)**  
   Serves normalized release JSON from Cloudflare's edge PoP using dual caching (`caches.default` + **60-second** shared in-isolate memory), server-side `GITHUB_TOKEN` (5,000 req/hr), conditional `If-None-Match` (ETag `304` = **0 rate-limit cost**), and `Cache-Control: public, max-age=30, s-maxage=60, stale-while-revalidate=86400`.
4. **Layer 4 — Zero-Glitch `localStorage` SWR & Deleted-Release Recovery (`client.ts`, `ReleaseExplorer.svelte`)**  
   `isResultNewer()` uses **`fetchedAt`** as the primary truth clock (with source authority `live` > `edge` > `build` > `cache` > `snapshot` as tie-breaker), ensuring newly published releases, deleted top releases, and empty release lists (`status: 'empty'`) always supersede stale browser caches. If the currently viewed `selectedTag` is deleted on GitHub, `ReleaseExplorer.svelte` automatically resets `selectedTag` and `userPickedVersion` to the latest valid version (or `EmptyReleaseState`) with zero 404 links.

---

## 2. Recommended Setup: Signed GitHub Webhook → `/api/rebuild` Gatekeeper (3 Minutes)

### Step A — Create a Cloudflare Pages Deploy Hook
1. Open **Cloudflare Dashboard** → **Workers & Pages** → select **`typing-freex`**.
2. Go to **Settings** → **Builds & deployments** → **Deploy hooks** → **Add deploy hook**.
3. Fill in:
   - **Deploy hook name**: `github-release-gatekeeper`
   - **Branch to build**: `main`
4. Click **Save** and copy the generated secret URL:
   ```text
   https://api.cloudflare.com/client/v4/pages/webhooks/deploy_hooks/<your-hook-id>
   ```

### Step B — Generate a Webhook Secret & Add Both Secrets to Cloudflare Pages
1. Generate a strong random secret in your terminal:
   ```bash
   openssl rand -hex 32
   ```
2. In **Cloudflare Dashboard** → **Workers & Pages** → **`typing-freex`** → **Settings** → **Environment variables** → **Production**, add two **Encrypted (Secret)** variables:
   - `GITHUB_WEBHOOK_SECRET` = `<the 64-char hex secret from step 1>`
   - `CF_DEPLOY_HOOK_URL` = `https://api.cloudflare.com/client/v4/pages/webhooks/deploy_hooks/<your-hook-id>`
3. Redeploy once (or push `v3.0.3` to `gnurendang/typing-freex-web`) so Cloudflare Pages loads the new secrets into `functions/api/rebuild.ts`.

### Step C — Connect `gnurendang/typing-freex` Releases Webhook
1. Open your desktop app repository: **`https://github.com/gnurendang/typing-freex`**.
2. Go to **Settings** → **Webhooks** → **Add webhook**.
3. Configure:
   - **Payload URL**: `https://typing-freex.unix.my.id/api/rebuild`
   - **Content type**: `application/json`
   - **Secret**: Paste the exact `GITHUB_WEBHOOK_SECRET` value from Step B.
   - **SSL verification**: Enable SSL verification.
   - **Which events would you like to trigger this webhook?**: Select **Let me select individual events** → uncheck *Pushes* → check **ONLY `Releases`**.
   - **Active**: Checked.
4. Click **Add webhook**. GitHub immediately sends a `ping` event and `/api/rebuild` responds `200 OK {"ok":true,"triggered":false,"reason":"ping_acknowledged"}`.

---

## 3. Webhook Event Filter Matrix (Quota Protection)

| GitHub Event / Action | `release.draft` | Triggers Rebuild? | Edge Cache Purged? | Reason |
| :--- | :---: | :---: | :---: | :--- |
| `ping` | — | No (`200`) | No | `ping_acknowledged` |
| `release` → `published` | `false` | **Yes (`200`)** | **Yes** | `release_published` |
| `release` → `deleted` | `false` | **Yes (`200`)** | **Yes** | `release_deleted` |
| `release` → `unpublished` | `true` | **Yes (`200`)** | **Yes** | `release_unpublished` |
| `release` → `edited` | `false` | **Yes (`200`)** | **Yes** | `release_edited` |
| `release` → `released` | `false` | No (`200`) | No | `ignored_action` (prevents double-build with `published`) |
| `release` → `created` / `prereleased` | any | No (`200`) | No | `ignored_action` |
| `release` → `published` / `deleted` / `edited` | `true` | No (`200`) | No | `draft_release_ignored` |

---

## 4. Optional Alternative: Debounced GitHub Actions Workflow

If you prefer triggering rebuilds from GitHub Actions with automatic cancellation during rapid consecutive edits/deletes, add `.github/workflows/sync-website.yml` to **`gnurendang/typing-freex`** and store your Deploy Hook URL in repository secret `CF_DEPLOY_HOOK_URL`:

```yaml
name: Sync Typing FreeX Website

on:
  release:
    types: [published, deleted, unpublished, edited]

concurrency:
  group: cf-pages-typing-freex-web
  cancel-in-progress: true

jobs:
  trigger-cloudflare-pages:
    if: github.event.action == 'unpublished' || github.event.release.draft == false
    runs-on: ubuntu-latest
    steps:
      - name: Debounce rapid release edits (15s)
        run: sleep 15
      - name: Trigger Cloudflare Pages Deploy Hook
        run: curl --fail --silent --show-error -X POST "${{ secrets.CF_DEPLOY_HOOK_URL }}"
```

---

## 5. Verifying Edge Caching & Webhook Endpoint in Production

Check the live `/api/releases` endpoint headers:

```bash
curl -sI https://typing-freex.unix.my.id/api/releases
```

Expected headers:
- `HTTP/2 200`
- `content-type: application/json; charset=utf-8`
- `cache-control: public, max-age=30, s-maxage=60, stale-while-revalidate=86400`
- `x-tfx-cache: HIT` (or `MISS` right after a webhook purge / cold request, then `HIT` for 60s)

Verify `/api/rebuild` rejects unsigned requests (fail-closed):

```bash
curl -i -X POST https://typing-freex.unix.my.id/api/rebuild -d '{}'
# Expected: HTTP/2 401 {"ok":false,"triggered":false,"reason":"invalid_signature"}
```
