# Banner Management

Business-owner banner CMS owned by `features/marketing`. Storefront renders published, schedule-aware banners with analytics hooks.

## Acceptance

| Criterion | Implementation |
|-----------|----------------|
| Create banners | Admin create + editor |
| Schedule banners | `startsAt` / `endsAt` |
| CTA buttons | `ctaLabel` + `ctaHref` |
| Mobile/Desktop images | Separate image URLs |
| Banner ordering | `@dnd-kit` + `reorderBanners` |
| Banner preview | `/admin/marketing/banners/preview` |
| Banner publishing | Snapshot to `BannerBoard.publishedPayload` |
| Analytics hooks | Impression/click → `/api/marketing/banner-events` + `window.__commerceBannerAnalytics` |

## Architecture

```
Admin /admin/marketing/banners
  → draft Banner rows on BannerBoard
  → Publish → publishedPayload JSON

Storefront /
  → getPublishedBanners({ placement })
  → BannerCarousel (responsive images + CTA)
  → POST /api/marketing/banner-events (impressions/clicks)
```

| Module | Role |
|--------|------|
| **marketing** | Draft/publish, manager UI, carousel, analytics hooks |
| **storefront** | Renders top + mid placements on `/` |

## Draft vs publish

- Edits update draft `Banner` rows
- **Publish** copies enabled banners into `publishedPayload`
- Live site reads published snapshot only, then filters by schedule window
- Preview uses enabled draft banners in the current schedule window

## Placements

| Placement | Storefront |
|-----------|------------|
| `HOMEPAGE_TOP` | Above homepage sections |
| `GLOBAL` | Included with homepage top |
| `HOMEPAGE_MID` | After the first homepage section |

## Analytics hooks

1. Client: `useBannerImpression` / `trackBannerClick`
2. Optional browser sink: `window.__commerceBannerAnalytics`
3. Server: structured logs via `recordBannerAnalyticsEvent`

Swap the log sink for PostHog/GA without changing the carousel.

## Permissions

- `Marketing.View` / `Marketing.Edit` — OWNER, MANAGER, MARKETING

## Routes

| Path | Purpose |
|------|---------|
| `/admin/marketing/banners` | Manager |
| `/admin/marketing/banners/preview` | Draft preview |
| `/api/marketing/banner-events` | Analytics ingest |
| `/` | Published banners + homepage |

## Config

`featureFlags.marketing = true`

## Out of scope

- Media library picker (URLs work today)
- A/B testing / multi-variant banners
- Full campaign engine (`marketingEngine`)
- Impression dashboards in admin analytics
