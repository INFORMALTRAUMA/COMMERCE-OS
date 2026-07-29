# Payments

Replaceable payment provider abstraction owned by `features/payments`.

## Acceptance

| Criterion | Implementation |
|-----------|----------------|
| Provider interface | `PaymentProvider` |
| Stripe implementation | `stripePaymentProvider` |
| Mock implementation | `mockPaymentProvider` (`PAYMENT_PROVIDER=mock`, non-production) |
| Razorpay placeholder | `razorpayPaymentProvider` (same interface, throws until implemented) |
| Payment service | Intent / confirm / fail / retry orchestration |
| Payment intent | Provider `createIntent` + order linkage |
| Success flow | Verify intent → `PAID`/`CAPTURED` → `commitStockForOrder` |
| Failure flow | `recordPaymentFailure` → `FAILED` (retryable) |
| Retry support | Cancel dead intent → new intent |
| Logging | Structured Pino logs on create/confirm/fail/retry |
| Secure | Secrets server-only; client gets `clientSecret` + publishable key; success re-verified server-side |
| Replaceable | `resolvePaymentProvider()` from `PAYMENT_PROVIDER` |
| No business logic in providers | Adapters map gateway APIs only |

## Architecture

```
Checkout confirmation UI
  → PaymentCheckoutPanel
    → StripePaymentPanel | MockPaymentPanel
      → POST /api/payments/intents | retry | confirm | fail
        → (+ mock) POST /api/payments/mock/complete
        → payment.service (business rules)
          → PaymentProvider (Stripe | Razorpay | Mock)
          → Orders.updateOrderPayment
          → Inventory.commitStockForOrder
```

## Provider contract

```ts
interface PaymentProvider {
  id: "stripe" | "razorpay"
  createIntent(input): Promise<ProviderPaymentIntent>
  retrieveIntent(externalId): Promise<ProviderPaymentIntent>
  cancelIntent(externalId): Promise<ProviderPaymentIntent>
}
```

Providers must not:
- Update orders
- Touch inventory/cart
- Encode tax/shipping rules

## APIs

| Method | Path | Purpose |
|--------|------|---------|
| `GET` | `/api/payments/config` | Enabled + provider (no secrets) |
| `POST` | `/api/payments/intents` | Create/reuse intent |
| `POST` | `/api/payments/confirm` | Verify + capture success |
| `POST` | `/api/payments/fail` | Record failure |
| `POST` | `/api/payments/retry` | New intent after failure |
| `GET` | `/api/payments/:orderId` | Status |

## Configuration

```env
PAYMENT_PROVIDER=mock
# or stripe | razorpay
STRIPE_SECRET_KEY=
STRIPE_WEBHOOK_SECRET=
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=
RAZORPAY_KEY_ID=
RAZORPAY_KEY_SECRET=
```

`PAYMENT_PROVIDER=mock` shows a one-click **Pay now (mock)** button on the confirmation page. Blocked when `NODE_ENV=production`.
`featureFlags.payments = true`

## Security notes

- Never expose `STRIPE_SECRET_KEY` / Razorpay secret to the client
- Confirm success by **retrieving** the intent from the provider before marking paid
- Idempotent intent creation keys scoped per order attempt
- Amount is fixed from the Order total at intent creation

## Out of scope

- Stripe webhook handler (confirm API covers interactive success; webhook can be added later)
- Full Razorpay Orders API implementation
- Refunds / partial capture UI
