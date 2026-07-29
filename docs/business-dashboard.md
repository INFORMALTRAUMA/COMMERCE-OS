# Business Dashboard

Owner-focused store dashboard owned by `features/analytics`. Answers: **“What does my business need today?”**

## Acceptance

| Criterion | Implementation |
|-----------|----------------|
| Sales summary | Paid revenue today / 7d / 30d + order counts |
| Revenue cards | Four KPI tiles with optional WoW deltas |
| Recent orders | Latest 6 with status + link to detail |
| Inventory alerts | Low-stock items (Inventory `isLowStock`) |
| Popular products | Top sellers by units (last 30 days, paid orders) |
| Quick actions | Add product, orders, inventory, storefront |
| Business insights | Attention list derived from live metrics |
| Mobile dashboard | Stacked grid, 44px targets |
| Responsive charts | Recharts area chart (`ResponsiveContainer`) |
| Empty states | First-sale CTA + dashed empty panels |

## Architecture

```
/admin (thin page)
  → getBusinessDashboard(identity)
      → Orders aggregates (paid revenue, recent, awaiting payment)
      → Inventory low-stock scan
      → OrderItem popularity (30d)
  → BusinessDashboard UI
```

| Module | Role |
|--------|------|
| **analytics** | Dashboard composition, insights, chart UI |
| **orders** | Source of truth for sales/orders |
| **inventory** | Low-stock rules via `isLowStock` |
| **catalog** | Money formatting helpers |

## Permissions

- `Analytics.View` — **OWNER**, **MANAGER** only
- Other roles see a friendly denied state on `/admin`

## API

| Method | Path | Purpose |
|--------|------|---------|
| `GET` | `/api/admin/dashboard` | Full dashboard payload |

## Config

`featureFlags.analytics = true`

## Out of scope

- Website session analytics (PostHog)
- Real-time websocket updates

See also: [`analytics-dashboard.md`](./analytics-dashboard.md) for the date-filtered explorer at `/admin/analytics`.
