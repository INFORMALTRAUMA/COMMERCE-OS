# Mock data — Commerce OS

Production-quality fixtures for demos, UI development, and database seeding.

**Vertical:** Kiln & Cotton (contemporary Indian homeware)  
**Version:** see `DEMO_VERSION` in `constants.ts`

> Same architecture. Different data.  
> Swap this folder’s content to demonstrate another industry without changing app code.

## Layout

| File | Contents |
|------|----------|
| `constants.ts` | Brand, currency, Unsplash helpers |
| `types.ts` | Seed TypeScript contracts |
| `store.ts` | Suggested store identity |
| `categories.ts` | Nested + inactive + empty categories |
| `products.ts` | ACTIVE / DRAFT / ARCHIVED, variants, sale prices, OOS |
| `inventory.ts` | Warehouse + low-stock / reserved / OOS overrides |
| `customers.ts` | Synthetic auth users + addresses |
| `orders.ts` | Full lifecycle statuses + guest checkout |
| `promotions.ts` | Coupons (bps / minor units) across statuses |
| `homepage.ts` | Hero, featured, categories, promo, testimonials |
| `banners.ts` | Placements + scheduled + disabled |
| `navigation.ts` | HEADER / FOOTER / MOBILE trees |
| `notifications.ts` | Customer + admin in-app samples |
| `settings.ts` | Store settings + brand theme |
| `reviews.ts` | UX fixtures (no Prisma model yet) |
| `analytics.ts` | Dashboard snapshot for UI without queries |
| `media.ts` | Shared CDN image catalog |
| `scenarios/` | Empty states, errors, high-volume generator |

## Money conventions

- All amounts are **minor units** (paise for INR): `129900` → ₹1,299.00
- Percent discounts are **basis points**: `1000` → 10%
- Admin forms convert rupees ↔ minor units; fixtures stay in storage form

## Seeding

```bash
npm run db:seed
```

`prisma/seed` imports this package and upserts against `ensureDeploymentStore()`.

Optional env:

| Variable | Effect |
|----------|--------|
| `SEED_HIGH_VOLUME=true` | Also insert ~80 procedural products |
| `DEMO_OVERWRITE_STORE_NAME=true` | Rename store to Kiln & Cotton |

## Scenarios

```ts
import {
  emptyCatalog,
  errorScenarios,
  highVolumeProducts,
} from "@/mock-data";
```

- **Empty** — blank arrays + copy for empty-state screens
- **Errors** — invalid coupons, PIN, OOS SKUs, payment failure messages (not for DB insert)
- **High-volume** — deterministic catalog for pagination stress tests

## Reviews

There is no `Review` Prisma model. `reviews.ts` feeds testimonials / future features only.
