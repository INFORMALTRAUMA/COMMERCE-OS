# Shopping Cart

Guest and logged-in shopping carts owned by `features/cart`.

## Acceptance

| Criterion | Implementation |
|-----------|----------------|
| Add item | `POST /api/cart/items` + PDP `addItem` |
| Remove item | `DELETE /api/cart/items/:variantId` |
| Quantity updates | `PATCH /api/cart/items/:variantId` |
| Variant support | Lines keyed by `variantId` |
| Persistent cart | Prisma `Cart` / `CartItem` |
| Guest cart | HttpOnly `commerce-os-guest-cart` cookie |
| Logged-in cart | `Cart.userId` unique per store |
| Cart merge | `POST /api/cart/merge` on sign-in |
| Calculations | `calculateCartTotals` (subtotal, savings, total) |
| Validation | Zod + ACTIVE product + Inventory availability |
| APIs | `/api/cart/*` public (guest cookie / session) |
| UI | `/cart`, header badge, mobile bottom nav |
| Mobile optimisation | Thumb qty steppers, sticky summary |
| Optimistic updates | TanStack Query mutations + rollback |
| Error recovery | Toast + restore previous cart snapshot |

## Architecture

```
UI (PDP / Cart page / badges)
  → CartProvider (TanStack Query + optimistic mutations)
    → /api/cart/*
      → cart.service
        → Prisma Cart/CartItem
        → Inventory getPublicVariantAvailability
        → Identity (optional session)
```

- **Guest** carts identified by `guestToken` cookie
- **User** carts identified by `userId` after Better Auth session
- On sign-in, `CartMergeBridge` merges guest lines into the user cart and clears the guest cookie
- Legacy `localStorage` carts migrate once via `/api/cart/migrate`

## Data model

| Table | Role |
|-------|------|
| `carts` | Store-scoped cart (`userId` XOR `guestToken`) |
| `cart_items` | One row per variant; quantity in place |

Prices are **not** snapshotted — line totals use current Catalog variant prices at read time.

## APIs

| Method | Path | Purpose |
|--------|------|---------|
| `GET` | `/api/cart` | Current cart view |
| `DELETE` | `/api/cart` | Clear lines |
| `POST` | `/api/cart/items` | Add / increase |
| `PATCH` | `/api/cart/items/:variantId` | Set qty (`0` removes) |
| `DELETE` | `/api/cart/items/:variantId` | Remove line |
| `POST` | `/api/cart/merge` | Guest → user merge |
| `POST` | `/api/cart/migrate` | Legacy localStorage import |

## Optimistic updates

1. Cancel in-flight cart queries
2. Snapshot previous `CartView`
3. Apply optimistic line change
4. On error: restore snapshot + toast
5. On settle: invalidate `/api/cart`

## Out of scope

- Payment gateway capture (see `docs/checkout.md`)
- Multi-currency
- Saved-for-later lists
