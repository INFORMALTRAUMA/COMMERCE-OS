# Order Tracking

Customer and guest order tracking owned by `features/orders`. Courier adapters are replaceable (same pattern as payments).

## Acceptance

| Criterion | Implementation |
|-----------|----------------|
| Timeline | `OrderTrackingEvent` + `OrderTimeline` |
| Order status | Shown on tracking panel + badges |
| Shipment status | `Shipment.status` (`ShipmentStatus` enum) |
| Delivery estimates | Snapshotted from shipping method at place + shipment ETAs |
| Customer tracking page | `/account/orders/:id/tracking` |
| Public tracking | `/track` + `POST /api/orders/track` (order # + email) |
| Mobile optimisation | Stacked cards, 44px targets, scroll-friendly timeline |
| Loading states | `loading.tsx` + `OrderTrackingSkeleton` |
| Future courier integrations | `CourierProvider` + `resolveCourierProvider` |

## Architecture

```
Checkout.place
  → Orders.createOrder (ETA snapshot + ORDER_PLACED event)

Payments.confirm
  → Orders.updateOrderPayment (PAYMENT_CAPTURED event)

Admin ship
  → Orders.shipOrder
      → CourierProvider.registerShipment (manual today)
      → Shipment row + SHIPPED / IN_TRANSIT events

Customer / Guest
  → getCustomerOrderTracking / lookupPublicOrderTracking
      → OrderTrackingView (status + shipment + timeline)
```

### Courier provider contract

```ts
interface CourierProvider {
  id: "manual" | "delhivery" | "shiprocket"
  buildTrackingUrl(trackingNumber): string | null
  fetchTracking(trackingNumber): Promise<CourierTrackingSnapshot | null>
  registerShipment?(input): Promise<{ trackingNumber, trackingUrl, externalShipmentId }>
}
```

- **manual** — admin-entered AWB (default)
- **delhivery** — placeholder (URL helper only)
- **shiprocket** — reserved

Providers must not update order status or inventory. Orders service owns that.

## Data model

- `Shipment` — 1:1 with Order for MVP (split shipments later)
- `OrderTrackingEvent` — unified timeline (`ORDER` | `SHIPMENT` | `COURIER` | `SYSTEM`)
- Order ETA fields — `estimatedDaysMin/Max`, `estimatedDeliveryMinAt/MaxAt`

## Routes & APIs

| Surface | Path |
|---------|------|
| Public page | `/track` |
| Customer page | `/account/orders/:orderId/tracking` |
| Public API | `POST /api/orders/track` |
| Customer API | `GET /api/account/orders/:orderId/tracking` |
| Admin API | `GET /api/orders/:orderId/tracking` |
| Admin ship | `POST /api/orders/:orderId/ship` |

## Config

- `config/shipping.config.ts` — default provider + URL templates
- `featureFlags.orderTracking`

## Out of scope

- Live Delhivery/Shiprocket API sync
- Multi-parcel / split shipments UI
- SMS tracking notifications
