import type {
  OrderTrackingEvent as PrismaTrackingEvent,
  Shipment as PrismaShipment,
} from "@/generated/prisma/client";

import type {
  OrderTrackingView,
  OrderView,
  ShipmentStatus,
  ShipmentView,
  TrackingEventView,
} from "@/features/orders/types";

export function toShipmentView(record: PrismaShipment): ShipmentView {
  return {
    id: record.id,
    provider: record.provider,
    carrier: record.carrier,
    trackingNumber: record.trackingNumber,
    trackingUrl: record.trackingUrl,
    status: record.status,
    estimatedDeliveryMinAt: record.estimatedDeliveryMinAt?.toISOString() ?? null,
    estimatedDeliveryMaxAt: record.estimatedDeliveryMaxAt?.toISOString() ?? null,
    shippedAt: record.shippedAt?.toISOString() ?? null,
    deliveredAt: record.deliveredAt?.toISOString() ?? null,
    lastSyncedAt: record.lastSyncedAt?.toISOString() ?? null,
  };
}

export function toTrackingEventViews(
  events: PrismaTrackingEvent[],
): TrackingEventView[] {
  if (events.length === 0) {
    return [];
  }
  const sorted = [...events].sort(
    (a, b) => a.occurredAt.getTime() - b.occurredAt.getTime(),
  );
  const lastId = sorted[sorted.length - 1]?.id;
  return sorted.map((event) => ({
    id: event.id,
    code: event.code,
    title: event.title,
    description: event.description,
    source: event.source,
    occurredAt: event.occurredAt.toISOString(),
    isCurrent: event.id === lastId,
  }));
}

export function formatDeliveryEstimate(input: {
  minAt: string | null;
  maxAt: string | null;
  daysMin: number | null;
  daysMax: number | null;
}): string | null {
  if (input.minAt && input.maxAt) {
    const min = new Date(input.minAt);
    const max = new Date(input.maxAt);
    const sameDay =
      min.toDateString() === max.toDateString();
    if (sameDay) {
      return `Expected by ${min.toLocaleDateString()}`;
    }
    return `Expected ${min.toLocaleDateString()} – ${max.toLocaleDateString()}`;
  }
  if (input.daysMin != null && input.daysMax != null) {
    if (input.daysMin === input.daysMax) {
      return `Typically ${input.daysMin} day${input.daysMin === 1 ? "" : "s"}`;
    }
    return `Typically ${input.daysMin}–${input.daysMax} business days`;
  }
  return null;
}

export function buildOrderTrackingView(input: {
  order: OrderView & {
    shippingCity: string;
    shippingState: string;
    shippingCountry: string;
  };
  shipment: PrismaShipment | null;
  events: PrismaTrackingEvent[];
}): OrderTrackingView {
  const shipment = input.shipment ? toShipmentView(input.shipment) : null;
  const estimatedDeliveryMinAt =
    shipment?.estimatedDeliveryMinAt ?? input.order.estimatedDeliveryMinAt;
  const estimatedDeliveryMaxAt =
    shipment?.estimatedDeliveryMaxAt ?? input.order.estimatedDeliveryMaxAt;

  return {
    orderId: input.order.id,
    orderNumber: input.order.orderNumber,
    orderStatus: input.order.status,
    paymentStatus: input.order.paymentStatus,
    shippingMethodLabel: input.order.shippingMethodLabel,
    estimatedDeliveryMinAt,
    estimatedDeliveryMaxAt,
    estimatedDaysMin: input.order.estimatedDaysMin,
    estimatedDaysMax: input.order.estimatedDaysMax,
    deliveryEstimateLabel: formatDeliveryEstimate({
      minAt: estimatedDeliveryMinAt,
      maxAt: estimatedDeliveryMaxAt,
      daysMin: input.order.estimatedDaysMin,
      daysMax: input.order.estimatedDaysMax,
    }),
    shipment,
    timeline: toTrackingEventViews(input.events),
    shippingCity: input.order.shippingCity,
    shippingState: input.order.shippingState,
    shippingCountry: input.order.shippingCountry,
    placedAt: input.order.createdAt,
  };
}

export function isDeliveredStatus(status: ShipmentStatus): boolean {
  return status === "DELIVERED";
}
