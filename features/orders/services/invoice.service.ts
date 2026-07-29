import {
  generateInvoiceNumber,
  toInvoiceView,
} from "@/features/orders/services/order-mapper";
import type { InvoiceView } from "@/features/orders/types";
import { getPrisma } from "@/lib/db";
import { NotFoundError, ValidationError } from "@/lib/errors";
import { createLogger } from "@/lib/logging";

const log = createLogger("orders.invoice");

type OrderForInvoice = {
  id: string;
  storeId: string;
  status: string;
  currency: string;
  subtotalAmount: number;
  shippingAmount: number;
  taxAmount: number;
  discountAmount: number;
  totalAmount: number;
  email: string;
  billingSameAsShipping: boolean;
  shippingFullName: string;
  shippingLine1: string;
  shippingLine2: string | null;
  shippingCity: string;
  shippingState: string;
  shippingPostalCode: string;
  shippingCountry: string;
  billingFullName: string | null;
  billingLine1: string | null;
  billingLine2: string | null;
  billingCity: string | null;
  billingState: string | null;
  billingPostalCode: string | null;
  billingCountry: string | null;
  items: Array<{
    productName: string;
    variantName: string;
    sku: string | null;
    quantity: number;
    unitPriceAmount: number;
    lineTotalAmount: number;
  }>;
};

function billingSnapshot(order: OrderForInvoice) {
  if (order.billingSameAsShipping) {
    return {
      fullName: order.shippingFullName,
      line1: order.shippingLine1,
      line2: order.shippingLine2,
      city: order.shippingCity,
      state: order.shippingState,
      postalCode: order.shippingPostalCode,
      country: order.shippingCountry,
    };
  }
  return {
    fullName: order.billingFullName ?? order.shippingFullName,
    line1: order.billingLine1 ?? order.shippingLine1,
    line2: order.billingLine2 ?? null,
    city: order.billingCity ?? order.shippingCity,
    state: order.billingState ?? order.shippingState,
    postalCode: order.billingPostalCode ?? order.shippingPostalCode,
    country: order.billingCountry ?? order.shippingCountry,
  };
}

/**
 * Issue an invoice snapshot for a paid order (idempotent).
 */
export async function issueInvoiceForOrder(
  order: OrderForInvoice,
): Promise<InvoiceView> {
  const prisma = getPrisma();

  const existing = await prisma.invoice.findUnique({
    where: { orderId: order.id },
    include: { lines: true, order: { select: { orderNumber: true } } },
  });
  if (existing) {
    return toInvoiceView(existing);
  }

  const payableStatuses = new Set([
    "PAID",
    "FULFILLING",
    "SHIPPED",
    "COMPLETED",
  ]);
  if (!payableStatuses.has(order.status)) {
    throw new ValidationError("Invoices are only issued for paid orders");
  }

  const billing = billingSnapshot(order);
  let invoiceNumber = generateInvoiceNumber();

  for (let attempt = 0; attempt < 5; attempt += 1) {
    try {
      const record = await prisma.invoice.create({
        data: {
          storeId: order.storeId,
          orderId: order.id,
          invoiceNumber,
          status: "ISSUED",
          currency: order.currency,
          subtotalAmount: order.subtotalAmount,
          shippingAmount: order.shippingAmount,
          taxAmount: order.taxAmount,
          discountAmount: order.discountAmount,
          totalAmount: order.totalAmount,
          billingFullName: billing.fullName,
          billingLine1: billing.line1,
          billingLine2: billing.line2,
          billingCity: billing.city,
          billingState: billing.state,
          billingPostalCode: billing.postalCode,
          billingCountry: billing.country,
          customerEmail: order.email,
          lines: {
            create: order.items.map((item) => ({
              description: `${item.productName} — ${item.variantName}`,
              sku: item.sku,
              quantity: item.quantity,
              unitPriceAmount: item.unitPriceAmount,
              lineTotalAmount: item.lineTotalAmount,
            })),
          },
        },
        include: { lines: true, order: { select: { orderNumber: true } } },
      });

      log.info(
        {
          invoiceId: record.id,
          invoiceNumber: record.invoiceNumber,
          orderId: order.id,
        },
        "Invoice issued",
      );

      return toInvoiceView(record);
    } catch (error) {
      const code =
        error && typeof error === "object" && "code" in error
          ? String((error as { code?: string }).code)
          : "";
      if (code === "P2002") {
        invoiceNumber = generateInvoiceNumber();
        continue;
      }
      throw error;
    }
  }

  throw new Error("Unable to allocate invoice number");
}

export async function getInvoiceForOrder(
  storeId: string,
  orderId: string,
): Promise<InvoiceView> {
  const prisma = getPrisma();
  const record = await prisma.invoice.findFirst({
    where: { storeId, orderId },
    include: { lines: true, order: { select: { orderNumber: true } } },
  });
  if (!record) {
    throw new NotFoundError("Invoice not found");
  }
  return toInvoiceView(record);
}
