import { PERMISSIONS } from "@/config/constants";
import type { AuthenticatedIdentity } from "@/features/identity/types";
import { ensureDeploymentStore } from "@/features/identity/services/store.service";
import { notifyOrderEvent } from "@/features/notifications/services";
import { resolveCourierProvider } from "@/features/orders/providers/resolve-courier";
import { assertOrderPermission } from "@/features/orders/services/order-permissions";
import {
  assertOrderStatusTransition,
} from "@/features/orders/services/order-transitions";
import {
  appendTrackingEvent,
  shipmentStatusMeta,
  statusTrackingMeta,
} from "@/features/orders/services/tracking-events";
import {
  buildOrderTrackingView,
  isDeliveredStatus,
} from "@/features/orders/services/tracking-mapper";
import { toOrderView } from "@/features/orders/services/order-mapper";
import type {
  CourierProviderId,
  OrderTrackingView,
  OrderView,
  ShipmentStatus,
} from "@/features/orders/types";
import {
  parseOrderId,
  parsePublicTrackLookup,
  parseShipOrder,
  parseSyncShipment,
} from "@/features/orders/validation";
import { getPrisma } from "@/lib/db";
import { ForbiddenError, NotFoundError, ValidationError } from "@/lib/errors";
import { createLogger } from "@/lib/logging";

const log = createLogger("orders.tracking");

const orderInclude = {
  items: true,
  invoice: { select: { id: true, invoiceNumber: true } },
} as const;

function addDays(base: Date, days: number): Date {
  const next = new Date(base);
  next.setUTCDate(next.getUTCDate() + days);
  return next;
}

/**
 * Create or update shipment + move order to SHIPPED (admin).
 */
export async function shipOrder(
  identity: AuthenticatedIdentity,
  orderIdInput: unknown,
  input: unknown,
): Promise<{ order: OrderView; tracking: OrderTrackingView }> {
  assertOrderPermission(identity.membership.role, PERMISSIONS.ORDER_UPDATE);
  const orderId = parseOrderId(orderIdInput);
  const data = parseShipOrder(input);
  const storeId = identity.membership.store.id;
  const prisma = getPrisma();

  const existing = await prisma.order.findFirst({
    where: { id: orderId, storeId },
    include: { ...orderInclude, shipment: true },
  });
  if (!existing) {
    throw new NotFoundError("Order not found");
  }

  if (existing.status === "CANCELLED") {
    throw new ValidationError("Cancelled orders cannot be shipped");
  }
  if (existing.status === "PENDING_PAYMENT") {
    throw new ValidationError("Unpaid orders cannot be shipped");
  }

  if (existing.status !== "SHIPPED" && existing.status !== "COMPLETED") {
    if (existing.status === "PAID") {
      assertOrderStatusTransition("PAID", "FULFILLING");
      await prisma.order.update({
        where: { id: orderId },
        data: { status: "FULFILLING" },
      });
      const fulfillingMeta = statusTrackingMeta("FULFILLING");
      await appendTrackingEvent({
        storeId,
        orderId,
        ...fulfillingMeta,
      });
    }
    assertOrderStatusTransition(
      existing.status === "PAID" ? "FULFILLING" : existing.status,
      "SHIPPED",
    );
  }

  const provider = resolveCourierProvider(data.provider);
  const registered = provider.registerShipment
    ? await provider.registerShipment({
        trackingNumber: data.trackingNumber,
        carrier: data.carrier,
        trackingUrl: data.trackingUrl,
        orderNumber: existing.orderNumber,
        destinationPostalCode: existing.shippingPostalCode,
      })
    : {
        externalShipmentId: null,
        trackingNumber: data.trackingNumber,
        trackingUrl: data.trackingUrl ?? null,
      };

  const trackingUrl =
    registered.trackingUrl ??
    data.trackingUrl ??
    provider.buildTrackingUrl(registered.trackingNumber);

  const estimatedDeliveryMinAt =
    existing.estimatedDeliveryMinAt ??
    (existing.estimatedDaysMin != null
      ? addDays(new Date(), existing.estimatedDaysMin)
      : null);
  const estimatedDeliveryMaxAt =
    existing.estimatedDeliveryMaxAt ??
    (existing.estimatedDaysMax != null
      ? addDays(new Date(), existing.estimatedDaysMax)
      : null);

  const now = new Date();
  const shipment = existing.shipment
    ? await prisma.shipment.update({
        where: { id: existing.shipment.id },
        data: {
          provider: provider.id,
          carrier: data.carrier ?? null,
          trackingNumber: registered.trackingNumber,
          trackingUrl,
          status: "IN_TRANSIT",
          externalShipmentId: registered.externalShipmentId,
          estimatedDeliveryMinAt,
          estimatedDeliveryMaxAt,
          shippedAt: existing.shipment.shippedAt ?? now,
          lastSyncedAt: now,
        },
      })
    : await prisma.shipment.create({
        data: {
          storeId,
          orderId,
          provider: provider.id,
          carrier: data.carrier ?? null,
          trackingNumber: registered.trackingNumber,
          trackingUrl,
          status: "IN_TRANSIT",
          externalShipmentId: registered.externalShipmentId,
          estimatedDeliveryMinAt,
          estimatedDeliveryMaxAt,
          shippedAt: now,
          lastSyncedAt: now,
        },
      });

  const orderRecord = await prisma.order.update({
    where: { id: orderId },
    data: {
      ...(existing.status === "COMPLETED" || existing.status === "SHIPPED"
        ? {}
        : { status: "SHIPPED" as const }),
      estimatedDeliveryMinAt:
        existing.estimatedDeliveryMinAt ?? estimatedDeliveryMinAt,
      estimatedDeliveryMaxAt:
        existing.estimatedDeliveryMaxAt ?? estimatedDeliveryMaxAt,
    },
    include: orderInclude,
  });

  if (existing.status !== "SHIPPED" && existing.status !== "COMPLETED") {
    const shippedMeta = statusTrackingMeta("SHIPPED");
    await appendTrackingEvent({
      storeId,
      orderId,
      shipmentId: shipment.id,
      code: shippedMeta.code,
      title: shippedMeta.title,
      description: data.trackingNumber
        ? `Tracking ${data.trackingNumber}${data.carrier ? ` via ${data.carrier}` : ""}`
        : shippedMeta.description,
      source: "SHIPMENT",
    });

    const transitMeta = shipmentStatusMeta("IN_TRANSIT");
    await appendTrackingEvent({
      storeId,
      orderId,
      shipmentId: shipment.id,
      ...transitMeta,
      source: "SHIPMENT",
    });

    void notifyOrderEvent({
      storeId,
      orderId: orderRecord.id,
      orderNumber: orderRecord.orderNumber,
      email: orderRecord.email,
      phone: orderRecord.phone,
      userId: orderRecord.userId,
      event: "shipped",
      trackingUrl: shipment.trackingUrl,
    });
  } else {
    await appendTrackingEvent({
      storeId,
      orderId,
      shipmentId: shipment.id,
      code: "TRACKING_UPDATED",
      title: "Tracking updated",
      description: data.trackingNumber
        ? `Tracking ${data.trackingNumber}`
        : "Shipment details updated",
      source: "SHIPMENT",
    });
  }

  log.info(
    {
      orderId,
      shipmentId: shipment.id,
      provider: provider.id,
      trackingNumber: shipment.trackingNumber,
    },
    "Order shipped",
  );

  const tracking = await getTrackingForOrder(storeId, orderId);
  return { order: toOrderView(orderRecord), tracking };
}

/**
 * Pull live courier status when the provider supports it.
 */
export async function syncShipmentTracking(
  identity: AuthenticatedIdentity,
  orderIdInput: unknown,
  input: unknown = {},
): Promise<OrderTrackingView> {
  assertOrderPermission(identity.membership.role, PERMISSIONS.ORDER_UPDATE);
  const orderId = parseOrderId(orderIdInput);
  parseSyncShipment(input);
  const storeId = identity.membership.store.id;
  const prisma = getPrisma();

  const shipment = await prisma.shipment.findFirst({
    where: { orderId, storeId },
  });
  if (!shipment?.trackingNumber) {
    throw new ValidationError("No tracking number to sync");
  }

  const provider = resolveCourierProvider(shipment.provider);
  const snapshot = await provider.fetchTracking(shipment.trackingNumber);
  if (!snapshot) {
    throw new ValidationError(
      "This courier does not support live tracking sync yet",
    );
  }

  const updated = await prisma.shipment.update({
    where: { id: shipment.id },
    data: {
      status: snapshot.status,
      trackingUrl: snapshot.trackingUrl ?? shipment.trackingUrl,
      estimatedDeliveryMinAt:
        snapshot.estimatedDeliveryMinAt ?? shipment.estimatedDeliveryMinAt,
      estimatedDeliveryMaxAt:
        snapshot.estimatedDeliveryMaxAt ?? shipment.estimatedDeliveryMaxAt,
      deliveredAt: snapshot.deliveredAt ?? shipment.deliveredAt,
      lastSyncedAt: new Date(),
    },
  });

  for (const event of snapshot.events) {
    await appendTrackingEvent({
      storeId,
      orderId,
      shipmentId: updated.id,
      code: event.code,
      title: event.title,
      description: event.description ?? null,
      source: "COURIER",
      occurredAt: event.occurredAt,
    });
  }

  if (isDeliveredStatus(snapshot.status as ShipmentStatus)) {
    const order = await prisma.order.findFirst({ where: { id: orderId } });
    if (order && order.status === "SHIPPED") {
      await prisma.order.update({
        where: { id: orderId },
        data: { status: "COMPLETED" },
      });
      const meta = statusTrackingMeta("COMPLETED");
      await appendTrackingEvent({
        storeId,
        orderId,
        shipmentId: updated.id,
        ...meta,
      });
    }
  }

  return getTrackingForOrder(storeId, orderId);
}

export async function getTrackingForOrder(
  storeId: string,
  orderId: string,
): Promise<OrderTrackingView> {
  const prisma = getPrisma();
  const order = await prisma.order.findFirst({
    where: { id: orderId, storeId },
    include: {
      ...orderInclude,
      shipment: true,
      trackingEvents: { orderBy: { occurredAt: "asc" } },
    },
  });
  if (!order) {
    throw new NotFoundError("Order not found");
  }

  const view = toOrderView(order);
  return buildOrderTrackingView({
    order: {
      ...view,
      shippingCity: order.shippingCity,
      shippingState: order.shippingState,
      shippingCountry: order.shippingCountry,
    },
    shipment: order.shipment,
    events: order.trackingEvents,
  });
}

export async function getCustomerOrderTracking(
  identity: AuthenticatedIdentity,
  orderIdInput: unknown,
): Promise<OrderTrackingView> {
  const orderId = parseOrderId(orderIdInput);
  const storeId = identity.membership.store.id;

  const owned = await getPrisma().order.findFirst({
    where: {
      id: orderId,
      storeId,
      OR: [
        { userId: identity.user.id },
        ...(identity.user.email
          ? [
              {
                email: {
                  equals: identity.user.email,
                  mode: "insensitive" as const,
                },
              },
            ]
          : []),
      ],
    },
    select: { id: true },
  });
  if (!owned) {
    throw new ForbiddenError("You do not have access to this order");
  }

  return getTrackingForOrder(storeId, orderId);
}

export async function getAdminOrderTracking(
  identity: AuthenticatedIdentity,
  orderIdInput: unknown,
): Promise<OrderTrackingView> {
  assertOrderPermission(identity.membership.role, PERMISSIONS.ORDER_VIEW);
  const orderId = parseOrderId(orderIdInput);
  return getTrackingForOrder(identity.membership.store.id, orderId);
}

/**
 * Guest / public lookup — order number + email (no orderId alone).
 */
export async function lookupPublicOrderTracking(
  input: unknown,
): Promise<OrderTrackingView> {
  const data = parsePublicTrackLookup(input);
  const store = await ensureDeploymentStore();
  const prisma = getPrisma();

  const order = await prisma.order.findFirst({
    where: {
      storeId: store.id,
      orderNumber: {
        equals: data.orderNumber,
        mode: "insensitive",
      },
      email: {
        equals: data.email,
        mode: "insensitive",
      },
    },
    select: { id: true },
  });

  if (!order) {
    throw new NotFoundError("No order found for that number and email");
  }

  return getTrackingForOrder(store.id, order.id);
}

export type { CourierProviderId };
