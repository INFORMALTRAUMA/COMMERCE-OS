import type {
  Invoice as PrismaInvoice,
  InvoiceLine as PrismaInvoiceLine,
  Order as PrismaOrder,
  OrderItem as PrismaOrderItem,
} from "@/generated/prisma/client";

import { getAllowedTransitions } from "@/features/orders/services/order-transitions";
import type {
  InvoiceView,
  OrderAddress,
  OrderListItem,
  OrderView,
} from "@/features/orders/types";

type OrderRecord = PrismaOrder & {
  items: PrismaOrderItem[];
  invoice?: { id: string; invoiceNumber: string } | null;
};

type InvoiceRecord = PrismaInvoice & {
  lines: PrismaInvoiceLine[];
  order: { orderNumber: string };
};

export function shippingFrom(record: PrismaOrder): OrderAddress {
  return {
    fullName: record.shippingFullName,
    line1: record.shippingLine1,
    line2: record.shippingLine2,
    city: record.shippingCity,
    state: record.shippingState,
    postalCode: record.shippingPostalCode,
    country: record.shippingCountry,
  };
}

export function billingFrom(record: PrismaOrder): OrderAddress {
  if (record.billingSameAsShipping) {
    return shippingFrom(record);
  }
  return {
    fullName: record.billingFullName ?? record.shippingFullName,
    line1: record.billingLine1 ?? record.shippingLine1,
    line2: record.billingLine2 ?? null,
    city: record.billingCity ?? record.shippingCity,
    state: record.billingState ?? record.shippingState,
    postalCode: record.billingPostalCode ?? record.shippingPostalCode,
    country: record.billingCountry ?? record.shippingCountry,
  };
}

export function toOrderView(record: OrderRecord): OrderView {
  return {
    id: record.id,
    orderNumber: record.orderNumber,
    status: record.status,
    paymentStatus: record.paymentStatus,
    paymentProvider: record.paymentProvider,
    paymentIntentId: record.paymentIntentId,
    currency: record.currency,
    subtotalAmount: record.subtotalAmount,
    shippingAmount: record.shippingAmount,
    taxAmount: record.taxAmount,
    discountAmount: record.discountAmount,
    couponCode: record.couponCode,
    promotionId: record.promotionId,
    promotionName: record.promotionName,
    totalAmount: record.totalAmount,
    shippingMethodId: record.shippingMethodId,
    shippingMethodLabel: record.shippingMethodLabel,
    email: record.email,
    phone: record.phone,
    isGuest: record.userId == null,
    shipping: shippingFrom(record),
    billing: billingFrom(record),
    billingSameAsShipping: record.billingSameAsShipping,
    customerNote: record.customerNote,
    estimatedDaysMin: record.estimatedDaysMin,
    estimatedDaysMax: record.estimatedDaysMax,
    estimatedDeliveryMinAt:
      record.estimatedDeliveryMinAt?.toISOString() ?? null,
    estimatedDeliveryMaxAt:
      record.estimatedDeliveryMaxAt?.toISOString() ?? null,
    items: record.items.map((item) => ({
      id: item.id,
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
    invoiceId: record.invoice?.id ?? null,
    invoiceNumber: record.invoice?.invoiceNumber ?? null,
    allowedTransitions: getAllowedTransitions(record.status),
    createdAt: record.createdAt.toISOString(),
    updatedAt: record.updatedAt.toISOString(),
  };
}

export function toOrderListItem(
  record: PrismaOrder & { _count: { items: number } },
): OrderListItem {
  return {
    id: record.id,
    orderNumber: record.orderNumber,
    status: record.status,
    paymentStatus: record.paymentStatus,
    email: record.email,
    currency: record.currency,
    totalAmount: record.totalAmount,
    itemCount: record._count.items,
    createdAt: record.createdAt.toISOString(),
  };
}

export function toInvoiceView(record: InvoiceRecord): InvoiceView {
  return {
    id: record.id,
    orderId: record.orderId,
    orderNumber: record.order.orderNumber,
    invoiceNumber: record.invoiceNumber,
    status: record.status,
    currency: record.currency,
    subtotalAmount: record.subtotalAmount,
    shippingAmount: record.shippingAmount,
    taxAmount: record.taxAmount,
    discountAmount: record.discountAmount,
    totalAmount: record.totalAmount,
    billing: {
      fullName: record.billingFullName,
      line1: record.billingLine1,
      line2: record.billingLine2,
      city: record.billingCity,
      state: record.billingState,
      postalCode: record.billingPostalCode,
      country: record.billingCountry,
    },
    customerEmail: record.customerEmail,
    lines: record.lines.map((line) => ({
      id: line.id,
      description: line.description,
      sku: line.sku,
      quantity: line.quantity,
      unitPriceAmount: line.unitPriceAmount,
      lineTotalAmount: line.lineTotalAmount,
    })),
    issuedAt: record.issuedAt.toISOString(),
    createdAt: record.createdAt.toISOString(),
  };
}

export function generateOrderNumber(now = new Date()): string {
  const y = now.getUTCFullYear();
  const m = String(now.getUTCMonth() + 1).padStart(2, "0");
  const d = String(now.getUTCDate()).padStart(2, "0");
  const suffix = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `ORD-${y}${m}${d}-${suffix}`;
}

export function generateInvoiceNumber(now = new Date()): string {
  const y = now.getUTCFullYear();
  const m = String(now.getUTCMonth() + 1).padStart(2, "0");
  const d = String(now.getUTCDate()).padStart(2, "0");
  const suffix = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `INV-${y}${m}${d}-${suffix}`;
}
