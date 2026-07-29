# Analytics Dashboard

Date-filtered business analytics for store owners and managers. Owned by `features/analytics`. Answers: **“How is the store performing — and what should I do next?”**

Complements the home **Business Dashboard** (`/admin`), which focuses on “needs attention today.”

## Acceptance

| Criterion | Implementation |
|-----------|----------------|
| Revenue overview | KPI tiles with vs-prior-period deltas |
| Orders overview | Placed / paid / pipeline / cancelled breakdown |
| Customers overview | Unique buyers, new vs returning, repeat rate |
| Conversion metrics | Payment conversion, fulfillment rate, repeat %, AOV |
| Top products | Units + revenue share in range |
| Sales trends | Responsive composed chart (revenue area + orders bars) |
| Date filters | 7 / 14 / 30 / 90 day presets + custom range |
| Export | CSV via `GET /api/admin/analytics/export` |
| Actionable insights | “What to do next” list with deep links |
| Permissions | `Analytics.View` — OWNER / MANAGER |

## Architecture

```
/admin/analytics?preset=30d
  → getAnalyticsDashboard(identity, range)
      → Order aggregates (paid revenue, status counts)
      → Customer emails (new / returning / repeat)
      → Daily sales series + top products
      → Insight rules (conversion, growth, loyalty, hero SKU)
  → AnalyticsDashboard UI
```

| Module | Role |
|--------|------|
| **analytics** | Explorer composition, charts, export, insights |
| **orders** | Source of truth for sales and statuses |
| **settings** | Store currency for formatting |
| **catalog** | Money formatting helpers |

## Conversion note

There is no session/pageview tracking yet. Conversion metrics are **order-based proxies** (e.g. paid ÷ placed), not classic visit→purchase rates. Documented in the UI hint.

## Permissions

- `Analytics.View` — **OWNER**, **MANAGER**
- Other roles see a denied state on `/admin/analytics`

## API

| Method | Path | Purpose |
|--------|------|---------|
| `GET` | `/api/admin/analytics` | JSON dashboard payload |
| `GET` | `/api/admin/analytics/export` | CSV download |

Query: `preset=7d\|14d\|30d\|90d\|custom` and, for custom, `from` / `to` as `YYYY-MM-DD`.

## Config

- `featureFlags.analytics = true`
- Admin nav item **Analytics** enabled

## Out of scope

- Website session / traffic analytics (PostHog-style)
- Real-time push updates
- Cohort / funnel visualization beyond order proxies
- Multi-currency reporting
