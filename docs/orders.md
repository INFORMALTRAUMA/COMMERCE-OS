# Orders

Order domain owned by `features/orders`. Owns creation snapshots, lifecycle transitions, history, invoices, and admin/customer APIs. Checkout places orders; Payments captures payment via `updateOrderPayment`.

## Acceptance

| Criterion | Implementation |
|-----------|----------------|
| Order creation | `createOrder` with line price snapshots |
| Order lifecycle | Transition graph in `order-transitions.ts` |
| Status management | `updateOrderStatus` + admin UI |
| Order history | Admin + customer list with filters |
| Invoice model | Prisma `Invoice` / `InvoiceLine` + issue on PAID |
| Admin order management | `/admin/orders` list + detail |
| Customer order history | `/account/orders` list + detail |
| Validation | Zod list / status / cancel schemas |
| APIs | `/api/orders/*` + `/api/account/orders/*` |
| Mobile UI | Card lists on small screens, 44px targets |

## Lifecycle

```
PENDING_PAYMENT → PAID → FULFILLING → SHIPPED → COMPLETED
       ↓            ↓         ↓
   CANCELLED    CANCELLED  CANCELLED
```

- `PENDING_PAYMENT → PAID` only via Payments (`updateOrderPayment`)
- Unpaid cancel releases reserved stock via Inventory
- Paid cancel (admin) does **not** auto-restore inventory (refunds out of scope)
- Invoice issued idempotently when order becomes `PAID`

## Architecture

```
Checkout.place → Orders.createOrder → Inventory.reserve
Payments.confirm → Orders.updateOrderPayment(PAID) → Invoice + Inventory.commit
Admin UI → Orders.updateOrderStatus / cancelOrder
Customer UI → Orders.listCustomerOrders / cancel (unpaid)
```

| Module | Role |
|--------|------|
| **orders** | Persistence, transitions, invoices, history |
| **checkout** | Orchestrates placement |
| **payments** | Capture; calls Orders payment update |
| **inventory** | Reserve / release / commit (called by others) |

## APIs

| Method | Path | Audience |
|--------|------|----------|
| `GET` | `/api/orders` | Admin list |
| `GET` | `/api/orders/:orderId` | Admin detail |
| `PATCH` | `/api/orders/:orderId/status` | Admin status |
| `POST` | `/api/orders/:orderId/cancel` | Admin cancel |
| `GET` | `/api/orders/:orderId/invoice` | Admin invoice |
| `GET` | `/api/account/orders` | Customer list |
| `GET` | `/api/account/orders/:orderId` | Customer detail |
| `POST` | `/api/account/orders/:orderId/cancel` | Customer cancel |
| `GET` | `/api/account/orders/:orderId/invoice` | Customer invoice |

## Permissions

- `Order.View` — OWNER, MANAGER, STAFF, CUSTOMER_SUPPORT
- `Order.Update` — OWNER, MANAGER, CUSTOMER_SUPPORT

Customers access only their own orders (`userId` or matching email).

## Routes

| Path | Purpose |
|------|---------|
| `/admin/orders` | Admin list |
| `/admin/orders/:orderId` | Admin detail + status |
| `/account/orders` | Customer history |
| `/account/orders/:orderId` | Customer detail |

## Out of scope

- Refunds / returns workflow
- PDF invoice export
- Partial fulfillments / split shipments (schema ready for multi-shipment later)

See also: `docs/order-tracking.md`
