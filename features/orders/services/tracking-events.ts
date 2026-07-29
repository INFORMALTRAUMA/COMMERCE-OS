import type { TrackingEventSource } from "@/features/orders/types";
import { getPrisma } from "@/lib/db";
import { createLogger } from "@/lib/logging";

const log = createLogger("orders.tracking-events");

export async function appendTrackingEvent(input: {
  storeId: string;
  orderId: string;
  shipmentId?: string | null;
  code: string;
  title: string;
  description?: string | null;
  source?: TrackingEventSource;
  occurredAt?: Date;
}): Promise<void> {
  const prisma = getPrisma();
  await prisma.orderTrackingEvent.create({
    data: {
      storeId: input.storeId,
      orderId: input.orderId,
      shipmentId: input.shipmentId ?? null,
      code: input.code,
      title: input.title,
      description: input.description ?? null,
      source: input.source ?? "SYSTEM",
      occurredAt: input.occurredAt ?? new Date(),
    },
  });
  log.info(
    { orderId: input.orderId, code: input.code },
    "Tracking event appended",
  );
}

export function statusTrackingMeta(status: string): {
  code: string;
  title: string;
  description: string;
  source: TrackingEventSource;
} {
  switch (status) {
    case "PENDING_PAYMENT":
      return {
        code: "ORDER_PLACED",
        title: "Order placed",
        description: "We received your order and are awaiting payment.",
        source: "ORDER",
      };
    case "PAID":
      return {
        code: "PAYMENT_CAPTURED",
        title: "Payment confirmed",
        description: "Payment was successful. We are preparing your order.",
        source: "ORDER",
      };
    case "FULFILLING":
      return {
        code: "FULFILLING",
        title: "Preparing for dispatch",
        description: "Your items are being packed.",
        source: "ORDER",
      };
    case "SHIPPED":
      return {
        code: "SHIPPED",
        title: "Shipped",
        description: "Your package is on the way.",
        source: "SHIPMENT",
      };
    case "COMPLETED":
      return {
        code: "COMPLETED",
        title: "Delivered",
        description: "Order completed.",
        source: "ORDER",
      };
    case "CANCELLED":
      return {
        code: "CANCELLED",
        title: "Cancelled",
        description: "This order was cancelled.",
        source: "ORDER",
      };
    default:
      return {
        code: status,
        title: status,
        description: "Order status updated.",
        source: "SYSTEM",
      };
  }
}

export function shipmentStatusMeta(status: string): {
  code: string;
  title: string;
  description: string;
} {
  switch (status) {
    case "LABEL_CREATED":
      return {
        code: "LABEL_CREATED",
        title: "Shipping label created",
        description: "Carrier label is ready.",
      };
    case "PICKED_UP":
      return {
        code: "PICKED_UP",
        title: "Picked up",
        description: "Carrier collected the package.",
      };
    case "IN_TRANSIT":
      return {
        code: "IN_TRANSIT",
        title: "In transit",
        description: "Package is moving through the network.",
      };
    case "OUT_FOR_DELIVERY":
      return {
        code: "OUT_FOR_DELIVERY",
        title: "Out for delivery",
        description: "Package is out for delivery today.",
      };
    case "DELIVERED":
      return {
        code: "DELIVERED",
        title: "Delivered",
        description: "Package was delivered.",
      };
    case "FAILED":
      return {
        code: "DELIVERY_FAILED",
        title: "Delivery attempt failed",
        description: "Carrier reported a failed delivery attempt.",
      };
    case "RETURNED":
      return {
        code: "RETURNED",
        title: "Returned",
        description: "Package was returned.",
      };
    case "CANCELLED":
      return {
        code: "SHIPMENT_CANCELLED",
        title: "Shipment cancelled",
        description: "Shipment was cancelled.",
      };
    default:
      return {
        code: "SHIPMENT_UPDATE",
        title: "Shipment updated",
        description: "Shipment status changed.",
      };
  }
}
