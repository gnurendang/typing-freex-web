# Anonymous Website Telemetry (Netlify Functions + Neon PostgreSQL)

This website supports optional, **100% anonymous, cookieless** daily aggregate counters powered by a single first-party Netlify Function (`POST /api/metrics`) and **Neon Serverless PostgreSQL**.

- **Zero Personal Data**: No cookies, no IP addresses, no User-Agent strings, no session IDs.
- **Privacy Respecting**: Automatically skipped when a visitor enables **Do Not Track (DNT)** or **Global Privacy Control (GPC)**.
- **Strict Allowlist**: Only ~16 predefined `(event_type, label)` combinations are accepted (`src/lib/metrics/schema.ts`), keeping database storage tiny (~16 rows/day max).
- **Safe Fallback**: If no database URL is configured (e.g., local `pnpm dev`, Vercel, or GitHub Pages), the endpoint silently returns `204 No Content` with zero errors.

---

## Step 1 — Create Your Free Neon PostgreSQL Database

You have two equally valid options:

### Option A: Standalone Free Neon Account (Recommended — Works on Any Netlify Plan)
1. Sign up or log in at **https://console.neon.tech/**.
2. Click **New Project**, name it `typing-freex-metrics`, choose the region closest to your visitors (e.g. Singapore `ap-southeast-1`), and click **Create Project**.
3. Copy your **Pooled Connection String** (starts with `postgresql://...`).

### Option B: Netlify DB (Managed Neon Inside Netlify)
- If your Netlify site uses Netlify's built-in Neon integration, Netlify automatically provides `NETLIFY_DATABASE_URL` — `netlify/functions/metrics.ts` reads `NETLIFY_DATABASE_URL ?? DATABASE_URL` automatically.

---

## Step 2 — Run the SQL Migration

1. Open the **SQL Editor** in your Neon Console.
2. Paste and run the contents of `db/migrations/001_daily_metrics.sql`:

```sql
CREATE TABLE IF NOT EXISTS daily_metrics (
  day        DATE    NOT NULL,
  event_type TEXT    NOT NULL,
  label      TEXT    NOT NULL,
  count      BIGINT  NOT NULL DEFAULT 1,
  PRIMARY KEY (day, event_type, label)
);

CREATE INDEX IF NOT EXISTS idx_daily_metrics_day
  ON daily_metrics (day DESC);
```

---

## Step 3 — Add `DATABASE_URL` in Netlify

1. Open your site in the **Netlify Dashboard**.
2. Go to **Project configuration** → **Environment variables** → **Add a variable**.
3. Key: `DATABASE_URL`
4. Value: paste your Neon `postgresql://...` connection string.
5. Scopes: enable **Functions** (and **Production**).
6. Click **Save**, then trigger a redeploy (**Deploys** → **Trigger deploy** → **Deploy site**).

---

## Step 4 — Ready-to-Use SQL Analytics Reports

Run any of these queries directly inside the **Neon SQL Editor** to view your stats:

### 1. Total Website Visits by Page (Last 30 Days)
```sql
SELECT label AS page, SUM(count) AS visits
FROM daily_metrics
WHERE event_type = 'pageview'
  AND day >= CURRENT_DATE - INTERVAL '30 days'
GROUP BY label
ORDER BY visits DESC;
```

### 2. Total Trakteer Donate Clicks (QR vs Button)
```sql
SELECT label AS source, SUM(count) AS clicks
FROM daily_metrics
WHERE event_type = 'donate'
GROUP BY label
ORDER BY clicks DESC;
```

### 3. Total Downloads by OS & Linux Distribution Format
```sql
SELECT label AS package_format, SUM(count) AS downloads
FROM daily_metrics
WHERE event_type = 'download'
GROUP BY label
ORDER BY downloads DESC;
```

### 4. Daily Trend (Last 14 Days)
```sql
SELECT day, event_type, SUM(count) AS total
FROM daily_metrics
WHERE day >= CURRENT_DATE - INTERVAL '14 days'
GROUP BY day, event_type
ORDER BY day DESC, event_type ASC;
```
