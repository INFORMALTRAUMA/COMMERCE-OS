# Promotions

Commercial discount engine owned by `features/promotions`. Coupons and discount rules plug into checkout; the Promotion umbrella leaves room for future campaign modules.

## Acceptance

| Criterion | Implementation |
|-----------|----------------|
| Coupons | `Coupon` + unique store code |
| Discount rules | Pure `discount-engine` + targets |
| Percentage discounts | `DiscountType.PERCENT` (basis points) |
| Fixed discounts | `DiscountType.FIXED` (minor units) |
| Expiry | `startsAt` / `endsAt` |
| Usage limits | Global + per-customer |
| Product-specific | `PromotionTarget` PRODUCT |
| Category promotions | `PromotionTarget` CATEGORY |
| Admin UI | `/admin/promotions` |
| APIs | `/api/promotions`, `/api/checkout/coupon` |
| Validation | Zod in `features/promotions/validation` |

## Architecture (future-ready)

```
Promotion (umbrella)
  ├── Coupon (code entry — optional for AUTOMATIC later)
  ├── PromotionTarget (ALL | PRODUCT | CATEGORY)
  └── PromotionRedemption (order audit)

Checkout
  → applyCouponCode()
  → buildCheckoutMoneySummary({ discountAmount })
  → Order snapshot (couponCode, promotionId, promotionName, discountAmount)
  → recordPromotionRedemption()
```

| Module | Role |
|--------|------|
| **promotions** | Rules, coupons, apply, redemptions, admin |
| **checkout** | Preview/place accept `couponCode` |
| **orders** | Persist discount + coupon snapshot |
| **marketing** | CMS only (homepage/banners) — no money |

Future modules (campaigns, BOGO, free shipping, auto-apply) attach as new `PromotionKind` / rule evaluators without changing Order money columns.

## Permissions

- `Coupon.View` / `Coupon.Edit` — OWNER, MANAGER, MARKETING

## Config

`featureFlags.promotions = true`  
`featureFlags.marketingEngine = true`

## Routes

| Path | Purpose |
|------|---------|
| `/admin/promotions` | List |
| `/admin/promotions/new` | Create |
| `/admin/promotions/[id]` | Edit |
| `GET/POST /api/promotions` | List / create |
| `GET/PATCH/DELETE /api/promotions/[id]` | Read / update / archive |
| `POST /api/checkout/coupon` | Validate against cart |
| `GET /api/checkout?couponCode=` | Preview with discount |

## Out of scope

- Stacking multiple coupons
- Automatic (silent) campaigns
- BOGO / free shipping rules
- Promo analytics dashboards
