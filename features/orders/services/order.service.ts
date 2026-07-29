import type { Prisma } from "@/generated/prisma/client";

import { PAGINATION, PERMISSIONS } from "@/config/constants";
import type { AuthenticatedIdentity } from "@/features/identity/types";
import { releaseStockForOrder } from "@/features/inventory/services";
import { notifyOrderEvent } from "@/features/notifications/services";
import { issueInvoiceForOrder } from "@/features/orders/services/invoice.service";
import {
  generateOrderNumber,
  toOrderListItem,
  toOrderView,
} from "@/features/orders/services/order-mapper";
import { assertOrderPermission } from "@/features/orders/services/order-permissions";
import {
  assertOrderStatusTransition,
  canCustomerCancel,
  getAllowedTransitions,
  releasesReservedStockOnCancel,
} from "@/features/orders/services/order-transitions";
import {
  appendTrackingEvent,
  statusTrackingMeta,
} from "@/features/orders/services/tracking-events";
import type {
  CreateOrderInput,
  InvoiceView,
  OrderListResult,
  OrderStatus,
  OrderView,
  PaymentStatus,
} from "@/features/orders/types";
import {
  parseCancelOrder,
  parseListOrders,
  parseOrderId,
  parseUpdateOrderStatus,
} from "@/features/orders/validation";
import { getPrisma } from "@/lib/db";
import { ForbiddenError, NotFoundError, ValidationError } from "@/lib/errors";
import { createLogger } from "@/lib/logging";

const log = createLogger("orders.service");

const orderInclude = {
  items: true,
  invoice: { select: { id: true, invoiceNumber: true } },
} as const;

/**
 * Persist a new order with line snapshots — owned by Orders domain.
 */
export async function createOrder(input: CreateOrderInput): Promise<OrderView> {
  const prisma = getPrisma();
  let orderNumber = generateOrderNumber();

  for (let attempt = 0; attempt < 5; attempt += 1) {
    try {
      const record = await prisma.order.create({
        data: {
          storeId: input.storeId,
          userId: input.userId,
          orderNumber,
          status: "PENDING_PAYMENT",
          paymentStatus: "PENDING",
          paymentProvider: null,
          paymentIntentId: null,
          currency: input.currency,
          subtotalAmount: input.subtotalAmount,
          shippingAmount: input.shippingAmount,
          taxAmount: input.taxAmount,
          discountAmount: input.discountAmount ?? 0,
          couponCode: input.couponCode ?? null,
          promotionId: input.promotionId ?? null,
          promotionName: input.promotionName ?? null,
          totalAmount: input.totalAmount,
          shippingMethodId: input.shippingMethodId,
          shippingMethodLabel: input.shippingMethodLabel,
          email: input.email,
          phone: input.phone,
          shippingFullName: input.shipping.fullName,
          shippingLine1: input.shipping.line1,
          shippingLine2: input.shipping.line2,
          shippingCity: input.shipping.city,
          shippingState: input.shipping.state,
          shippingPostalCode: input.shipping.postalCode,
          shippingCountry: input.shipping.country,
          billingSameAsShipping: input.billingSameAsShipping,
          billingFullName: input.billingSameAsShipping
            ? null
            : input.billing.fullName,
          billingLine1: input.billingSameAsShipping ? null : input.billing.line1,
          billingLine2: input.billingSameAsShipping ? null : input.billing.line2,
          billingCity: input.billingSameAsShipping ? null : input.billing.city,
          billingState: input.billingSameAsShipping ? null : input.billing.state,
          billingPostalCode: input.billingSameAsShipping
            ? null
            : input.billing.postalCode,
          billingCountry: input.billingSameAsShipping
            ? null
            : input.billing.country,
          customerNote: input.customerNote,
          estimatedDaysMin: input.estimatedDaysMin ?? null,
          estimatedDaysMax: input.estimatedDaysMax ?? null,
          estimatedDeliveryMinAt:
            input.estimatedDaysMin != null
              ? new Date(
                  Date.now() + input.estimatedDaysMin * 24 * 60 * 60 * 1000,
                )
              : null,
          estimatedDeliveryMaxAt:
            input.estimatedDaysMax != null
              ? new Date(
                  Date.now() + input.estimatedDaysMax * 24 * 60 * 60 * 1000,
                )
              : null,
          items: {
            create: input.items.map((item) => ({
              productId: item.productId,
              variantId: item.variantId,
              productName: item.productName,
              productSlug: item.productSlug,
              variantName: item.variantName,
              sku: item.sku,
              quantity: item.quantity,
              unitPriceAmount: item.unitPriceAmount,
              lineTotalAmount: item.lineTotalAmount,
              imageUrl: item.imageUrl,
            })),
          },
        },
        include: orderInclude,
      });

      const placed = statusTrackingMeta("PENDING_PAYMENT");
      await appendTrackingEvent({
        storeId: record.storeId,
        orderId: record.id,
        ...placed,
      });

      void notifyOrderEvent({
        storeId: record.storeId,
        orderId: record.id,
        orderNumber: record.orderNumber,
        email: record.email,
        phone: record.phone,
        userId: record.userId,
        event: "placed",
      });

      log.info(
        { orderId: record.id, orderNumber: record.orderNumber },
        "Order created",
      );

      return toOrderView(record);
    } catch (error) {
      const code =
        error && typeof error === "object" && "code" in error
          ? String((error as { code?: string }).code)
          : "";
      if (code === "P2002") {
        orderNumber = generateOrderNumber();
        continue;
      }
      throw error;
    }
  }

  throw new Error("Unable to allocate order number");
}

export async function getOrderById(
  storeId: string,
  orderId: string,
): Promise<OrderView> {
  const prisma = getPrisma();
  const record = await prisma.order.findFirst({
    where: { id: orderId, storeId },
    include: orderInclude,
  });
  if (!record) {
    throw new NotFoundError("Order not found");
  }
  return toOrderView(record);
}

export async function getOrderByNumber(
  storeId: string,
  orderNumber: string,
): Promise<OrderView> {
  const prisma = getPrisma();
  const record = await prisma.order.findFirst({
    where: { storeId, orderNumber },
    include: orderInclude,
  });
  if (!record) {
    throw new NotFoundError("Order not found");
  }
  return toOrderView(record);
}

export type UpdateOrderPaymentInput = {
  status?: OrderStatus;
  paymentStatus?: PaymentStatus;
  paymentProvider?: string | null;
  paymentIntentId?: string | null;
};

/**
 * Update payment-related fields on an order (Orders domain ownership).
 * Status changes still go through the transition graph.
 */
export async function updateOrderPayment(
  storeId: string,
  orderId: string,
  input: UpdateOrderPaymentInput,
): Promise<OrderView> {
  const prisma = getPrisma();
  const existing = await prisma.order.findFirst({
    where: { id: orderId, storeId },
    include: { items: true },
  });
  if (!existing) {
    throw new NotFoundError("Order not found");
  }

  if (existing.status === "CANCELLED") {
    throw new ValidationError("Cancelled orders cannot be updated");
  }

  if (input.status !== undefined) {
    assertOrderStatusTransition(existing.status, input.status);
  }

  const record = await prisma.order.update({
    where: { id: orderId },
    data: {
      ...(input.status !== undefined ? { status: input.status } : {}),
      ...(input.paymentStatus !== undefined
        ? { paymentStatus: input.paymentStatus }
        : {}),
      ...(input.paymentProvider !== undefined
        ? { paymentProvider: input.paymentProvider }
        : {}),
      ...(input.paymentIntentId !== undefined
        ? { paymentIntentId: input.paymentIntentId }
        : {}),
    },
    include: orderInclude,
  });

  if (record.status === "PAID" && input.status === "PAID") {
    try {
      await issueInvoiceForOrder(record);
    } catch (error) {
      log.error(
        { err: error, orderId: record.id },
        "Failed to issue invoice after payment",
      );
    }

    if (existing.status !== "PAID") {
      const meta = statusTrackingMeta("PAID");
      await appendTrackingEvent({
        storeId,
        orderId,
        ...meta,
      });

      void notifyOrderEvent({
        storeId,
        orderId: record.id,
        orderNumber: record.orderNumber,
        email: record.email,
        phone: record.phone,
        userId: record.userId,
        event: "paid",
      });
    }
  }

  const refreshed = await prisma.order.findFirst({
    where: { id: orderId },
    include: orderInclude,
  });

  log.info(
    {
      orderId,
      status: refreshed?.status ?? record.status,
      paymentStatus: refreshed?.paymentStatus ?? record.paymentStatus,
      paymentIntentId: refreshed?.paymentIntentId ?? record.paymentIntentId,
    },
    "Order payment updated",
  );

  return toOrderView(refreshed ?? record);
}

async function listOrdersInternal(
  storeId: string,
  input: unknown,
  whereExtra: Prisma.OrderWhereInput = {},
): Promise<OrderListResult> {
  const filters = parseListOrders(input);
  const prisma = getPrisma();

  const where: Prisma.OrderWhereInput = {
    storeId,
    ...whereExtra,
    ...(filters.status ? { status: filters.status } : {}),
    ...(filters.query
      ? {
          OR: [
            {
              orderNumber: {
                contains: filters.query,
                mode: "insensitive",
              },
            },
            {
              email: {
                contains: filters.query,
                mode: "insensitive",
              },
            },
          ],
        }
      : {}),
  };

  const page = filters.page;
  const pageSize = filters.pageSize;
  const skip = (page - 1) * pageSize;

  const [totalItems, records] = await Promise.all([
    prisma.order.count({ where }),
    prisma.order.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip,
      take: pageSize,
      include: { _count: { select: { items: true } } },
    }),
  ]);

  return {
    items: records.map(toOrderListItem),
    page,
    pageSize,
    totalItems,
    totalPages: Math.max(1, Math.ceil(totalItems / pageSize) || 1),
  };
}

/**
 * Admin order history for the store.
 */
export async function listAdminOrders(
  identity: AuthenticatedIdentity,
  input: unknown = {},
): Promise<OrderListResult> {
  assertOrderPermission(identity.membership.role, PERMISSIONS.ORDER_VIEW);
  return listOrdersInternal(identity.membership.store.id, input);
}

/**
 * Customer order history — own userId or matching email.
 */
export async function listCustomerOrders(
  identity: AuthenticatedIdentity,
  input: unknown = {},
): Promise<OrderListResult> {
  const email = identity.user.email;
  return listOrdersInternal(identity.membership.store.id, input, {
    OR: [
      { userId: identity.user.id },
      ...(email ? [{ email: { equals: email, mode: "insensitive" as const } }] : []),
    ],
  });
}

export async function getAdminOrder(
  identity: AuthenticatedIdentity,
  orderIdInput: unknown,
): Promise<OrderView> {
  assertOrderPermission(identity.membership.role, PERMISSIONS.ORDER_VIEW);
  const orderId = parseOrderId(orderIdInput);
  return getOrderById(identity.membership.store.id, orderId);
}

export async function getCustomerOrder(
  identity: AuthenticatedIdentity,
  orderIdInput: unknown,
): Promise<OrderView> {
  const orderId = parseOrderId(orderIdInput);
  const storeId = identity.membership.store.id;
  const order = await getOrderById(storeId, orderId);

  const owned =
    order &&
    (await getPrisma().order.findFirst({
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
    }));

  if (!owned) {
    throw new ForbiddenError("You do not have access to this order");
  }

  return order;
}

/**
 * Admin lifecycle status change (fulfillment path).
 */
export async function updateOrderStatus(
  identity: AuthenticatedIdentity,
  orderIdInput: unknown,
  input: unknown,
): Promise<OrderView> {
  assertOrderPermission(identity.membership.role, PERMISSIONS.ORDER_UPDATE);
  const orderId = parseOrderId(orderIdInput);
  const data = parseUpdateOrderStatus(input);
  const storeId = identity.membership.store.id;
  const prisma = getPrisma();

  const existing = await prisma.order.findFirst({
    where: { id: orderId, storeId },
    include: { items: true },
  });
  if (!existing) {
    throw new NotFoundError("Order not found");
  }

  assertOrderStatusTransition(existing.status, data.status);

  // Admin should not mark PAID here — payments own capture.
  if (data.status === "PAID" && existing.status === "PENDING_PAYMENT") {
    throw new ValidationError(
      "Mark paid via payment confirmation, not manual status update",
    );
  }

  if (data.status === "CANCELLED") {
    return cancelOrderInternal({
      storeId,
      orderId,
      actorUserId: identity.user.id,
      reason: data.note,
      allowPaidCancel: true,
    });
  }

  const record = await prisma.order.update({
    where: { id: orderId },
    data: { status: data.status },
    include: orderInclude,
  });

  const meta = statusTrackingMeta(data.status);
  await appendTrackingEvent({
    storeId,
    orderId,
    code: meta.code,
    title: meta.title,
    description: data.note ?? meta.description,
    source: meta.source,
  });

  if (data.status === "COMPLETED") {
    void notifyOrderEvent({
      storeId,
      orderId: record.id,
      orderNumber: record.orderNumber,
      email: record.email,
      phone: record.phone,
      userId: record.userId,
      event: "completed",
    });
  }

  log.info(
    {
      orderId,
      from: existing.status,
      to: data.status,
      note: data.note,
      actorUserId: identity.user.id,
      allowedNext: getAllowedTransitions(record.status),
    },
    "Order status updated",
  );

  return toOrderView(record);
}

/**
 * Customer or admin cancel — stock release only while unpaid.
 */
export async function cancelOrder(
  identity: AuthenticatedIdentity,
  orderIdInput: unknown,
  input: unknown = {},
  options: { asAdmin?: boolean } = {},
): Promise<OrderView> {
  const orderId = parseOrderId(orderIdInput);
  const data = parseCancelOrder(input);
  const storeId = identity.membership.store.id;

  if (options.asAdmin) {
    assertOrderPermission(identity.membership.role, PERMISSIONS.ORDER_UPDATE);
  } else {
    await getCustomerOrder(identity, orderId);
    const current = await getOrderById(storeId, orderId);
    if (!canCustomerCancel(current.status)) {
      throw new ValidationError(
        "Only unpaid orders can be cancelled from your account",
      );
    }
  }

  return cancelOrderInternal({
    storeId,
    orderId,
    actorUserId: identity.user.id,
    reason: data.reason,
    allowPaidCancel: Boolean(options.asAdmin),
  });
}

async function cancelOrderInternal(input: {
  storeId: string;
  orderId: string;
  actorUserId: string;
  reason?: string;
  allowPaidCancel: boolean;
}): Promise<OrderView> {
  const prisma = getPrisma();
  const existing = await prisma.order.findFirst({
    where: { id: input.orderId, storeId: input.storeId },
    include: { items: true },
  });
  if (!existing) {
    throw new NotFoundError("Order not found");
  }

  if (existing.status === "CANCELLED") {
    const cancelled = await prisma.order.findFirst({
      where: { id: existing.id },
      include: orderInclude,
    });
    return toOrderView(cancelled!);
  }

  assertOrderStatusTransition(existing.status, "CANCELLED");

  if (
    !input.allowPaidCancel &&
    !canCustomerCancel(existing.status)
  ) {
    throw new ValidationError("This order cannot be cancelled");
  }

  if (
    existing.status !== "PENDING_PAYMENT" &&
    !input.allowPaidCancel
  ) {
    throw new ValidationError("This order cannot be cancelled");
  }

  if (releasesReservedStockOnCancel(existing.status)) {
    for (const item of existing.items) {
      try {
        await releaseStockForOrder({
          storeId: input.storeId,
          variantId: item.variantId,
          quantity: item.quantity,
          orderId: existing.id,
          createdByUserId: input.actorUserId,
        });
      } catch (error) {
        log.error(
          { err: error, orderId: existing.id, variantId: item.variantId },
          "Failed to release stock on cancel",
        );
      }
    }
  } else {
    log.warn(
      { orderId: existing.id, status: existing.status },
      "Order cancelled after payment — inventory not auto-restored",
    );
  }

  const record = await prisma.order.update({
    where: { id: existing.id },
    data: {
      status: "CANCELLED",
      ...(existing.paymentStatus === "PENDING" ||
      existing.paymentStatus === "FAILED"
        ? { paymentStatus: "NOT_REQUIRED" }
        : {}),
    },
    include: orderInclude,
  });

  const meta = statusTrackingMeta("CANCELLED");
  await appendTrackingEvent({
    storeId: input.storeId,
    orderId: record.id,
    code: meta.code,
    title: meta.title,
    description: input.reason ?? meta.description,
    source: meta.source,
  });

  void notifyOrderEvent({
    storeId: input.storeId,
    orderId: record.id,
    orderNumber: record.orderNumber,
    email: record.email,
    phone: record.phone,
    userId: record.userId,
    event: "cancelled",
  });

  log.info(
    {
      orderId: record.id,
      reason: input.reason,
      actorUserId: input.actorUserId,
      previousStatus: existing.status,
    },
    "Order cancelled",
  );

  return toOrderView(record);
}

export async function getOrderInvoice(
  identity: AuthenticatedIdentity,
  orderIdInput: unknown,
  options: { asAdmin?: boolean } = {},
): Promise<InvoiceView> {
  const orderId = parseOrderId(orderIdInput);
  const storeId = identity.membership.store.id;

  if (options.asAdmin) {
    assertOrderPermission(identity.membership.role, PERMISSIONS.ORDER_VIEW);
  } else {
    await getCustomerOrder(identity, orderId);
  }

  const order = await getOrderById(storeId, orderId);
  if (
    order.status === "PENDING_PAYMENT" ||
    order.status === "CANCELLED" ||
    order.paymentStatus === "FAILED" ||
    order.paymentStatus === "PENDING"
  ) {
    throw new ValidationError("Invoice is available after payment");
  }

  const prisma = getPrisma();
  const record = await prisma.order.findFirst({
    where: { id: orderId, storeId },
    include: { items: true },
  });
  if (!record) {
    throw new NotFoundError("Order not found");
  }

  return issueInvoiceForOrder(record);
}

/** Default page size helper for empty lists */
export function emptyOrderList(): OrderListResult {
  return {
    items: [],
    page: PAGINATION.DEFAULT_PAGE,
    pageSize: PAGINATION.DEFAULT_PAGE_SIZE,
    totalItems: 0,
    totalPages: 1,
  };
}
