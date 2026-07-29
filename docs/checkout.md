# Checkout

Storefront checkout owned by `features/checkout`. Creates Orders, reserves Inventory, clears Cart. Payment capture is owned by `features/payments` on the confirmation page.

## Acceptance

| Criterion | Implementation |
|-----------|----------------|
| Shipping information | Address form + Zod validation |
| Billing information | Same-as-shipping or separate address |
| Address validation | Country allow-list + IN PIN (6 digits) |
| Shipping method | Config-driven methods (`checkoutConfig`) |
| Tax calculation | Config GST (bps) — exclusive by default |
| Order summary | Live preview from `/api/checkout` |
| Checkout validation | Zod + cart availability issues |
| Mobile checkout | Stacked sections, sticky summary on desktop |
| Loading states | Preview spinner + route `loading.tsx` |
| Error handling | Route `error.tsx` + toast on place failure |
| Payment handoff | `preparePaymentForOrder` + confirmation `PaymentCheckoutPanel` |
| Payment-ready | Order `PENDING_PAYMENT` + live Pay UI |

## Architecture

```
Checkout UI
  → GET /api/checkout (preview)
  → POST /api/checkout/place
      → Orders.createOrder (snapshots)
      → Inventory.reserveStockForOrder
      → Cart.clearCart
      → payment handoff metadata
Confirmation
  → features/payments (intent / confirm / retry)
```

| Module | Role |
|--------|------|
| **checkout** | Flow, tax/shipping math, address validation, payment handoff |
| **orders** | Persist `Order` / `OrderItem` |
| **inventory** | Reserve stock for order; commit on payment success |
| **cart** | Source lines; cleared after place |
| **payments** | Provider abstraction + capture (see `docs/payments.md`) |

## Payment integration seam

Checkout places the order and reserves stock. **Payment capture** is owned by `features/payments`:

1. Confirmation page mounts `PaymentCheckoutPanel`
2. `POST /api/payments/intents` creates a provider PaymentIntent
3. Stripe Elements confirms client-side
4. `POST /api/payments/confirm` re-verifies with the provider, marks order paid, commits stock

See `docs/payments.md`.

## Routes

| Path | Purpose |
|------|---------|
| `/checkout` | Checkout form |
| `/checkout/confirmation/:orderId` | Confirmation + payment slot |
| `GET /api/checkout` | Preview |
| `POST /api/checkout/place` | Place order |
| `GET /api/checkout/shipping-methods` | Methods list |
| `GET /api/checkout/orders/:orderId` | Confirmation data |

## Config

`config/checkout.config.ts` — shipping methods, tax rate, deferred payment message.

## Out of scope

- Coupons / discounts engine — see `docs/promotions.md`
- Multi-currency
