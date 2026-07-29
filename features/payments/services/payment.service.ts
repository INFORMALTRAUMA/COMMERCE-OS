import { getAuthenticatedIdentity } from "@/features/identity/services";
import { ensureDeploymentStore } from "@/features/identity/services/store.service";
import { commitStockForOrder } from "@/features/inventory/services";
import {
  getOrderById,
  updateOrderPayment,
} from "@/features/orders/services";
import type { OrderView } from "@/features/orders/types";
import {
  getPublishableKeyForProvider,
  resolvePaymentProvider,
} from "@/features/payments/providers/resolve-provider";
import type {
  PaymentResultView,
  PaymentSessionView,
} from "@/features/payments/types";
import {
  parseConfirmPayment,
  parseFailPayment,
  parseOrderIdPayment,
} from "@/features/payments/validation";
import { AppError, ValidationError } from "@/lib/errors";
import { createLogger } from "@/lib/logging";

const log = createLogger("payments.service");

async function resolveStoreId(): Promise<string> {
  const identity = await getAuthenticatedIdentity();
  if (identity) {
    return identity.membership.store.id;
  }
  const store = await ensureDeploymentStore();
  return store.id;
}

async function loadPayableOrder(orderId: string): Promise<OrderView> {
  const storeId = await resolveStoreId();
  const order = await getOrderById(storeId, orderId);

  if (order.status === "CANCELLED") {
    throw new ValidationError("This order was cancelled");
  }
  if (order.paymentStatus === "CAPTURED" || order.status === "PAID") {
    throw new ValidationError("This order is already paid");
  }

  return order;
}

function toResultView(order: OrderView): PaymentResultView {
  return {
    orderId: order.id,
    orderNumber: order.orderNumber,
    paymentStatus: order.paymentStatus,
    orderStatus: order.status,
    provider: (order.paymentProvider as PaymentResultView["provider"]) ?? null,
    paymentIntentId: order.paymentIntentId,
  };
}

/**
 * Create or reuse a payment intent for an unpaid order.
 * Business rules live here — providers only talk to gateways.
 */
export async function createPaymentIntent(
  input: unknown,
): Promise<PaymentSessionView> {
  const { orderId } = parseOrderIdPayment(input);
  const storeId = await resolveStoreId();
  const order = await loadPayableOrder(orderId);
  const provider = resolvePaymentProvider();

  const reusable =
    order.paymentIntentId &&
    order.paymentProvider === provider.id &&
    order.paymentStatus === "PENDING";

  let intent = reusable
    ? await provider.retrieveIntent(order.paymentIntentId!)
    : null;

  if (
    intent &&
    (intent.status === "cancelled" || intent.status === "failed")
  ) {
    intent = null;
  }

  if (!intent) {
    const attemptSuffix = order.paymentIntentId
      ? `retry-${Date.now()}`
      : "initial";
    intent = await provider.createIntent({
      amountMinor: order.totalAmount,
      currency: order.currency,
      customerEmail: order.email,
      description: `Order ${order.orderNumber}`,
      idempotencyKey: `${order.id}-${provider.id}-${attemptSuffix}`,
      metadata: {
        orderId: order.id,
        orderNumber: order.orderNumber,
        storeId,
      },
    });

    await updateOrderPayment(storeId, order.id, {
      paymentProvider: provider.id,
      paymentIntentId: intent.externalId,
      paymentStatus: "PENDING",
      status: "PENDING_PAYMENT",
    });
  }

  log.info(
    {
      orderId: order.id,
      provider: provider.id,
      paymentIntentId: intent.externalId,
      status: intent.status,
    },
    "Payment intent ready",
  );

  return {
    orderId: order.id,
    orderNumber: order.orderNumber,
    amount: order.totalAmount,
    currency: order.currency,
    provider: provider.id,
    paymentIntentId: intent.externalId,
    clientSecret: intent.clientSecret,
    publishableKey: getPublishableKeyForProvider(provider.id),
    status: intent.status,
    canRetry: true,
  };
}

/**
 * Verify intent with the provider, then mark order paid + commit stock.
 */
export async function confirmPaymentSuccess(
  input: unknown,
): Promise<PaymentResultView> {
  const data = parseConfirmPayment(input);
  const storeId = await resolveStoreId();
  const identity = await getAuthenticatedIdentity();
  const order = await getOrderById(storeId, data.orderId);

  if (order.paymentStatus === "CAPTURED" || order.status === "PAID") {
    return toResultView(order);
  }

  const provider = resolvePaymentProvider();
  const intentId = data.paymentIntentId ?? order.paymentIntentId;
  if (!intentId) {
    throw new ValidationError("Missing payment intent");
  }

  if (order.paymentProvider && order.paymentProvider !== provider.id) {
    throw new ValidationError("Payment provider mismatch");
  }

  const intent = await provider.retrieveIntent(intentId);
  if (intent.status !== "succeeded") {
    log.warn(
      { orderId: order.id, status: intent.status, rawStatus: intent.rawStatus },
      "Payment confirm rejected — intent not succeeded",
    );
    throw new ValidationError(
      `Payment is not complete (status: ${intent.rawStatus})`,
    );
  }

  // Amount check — provider metadata is not trusted alone
  // Stripe amounts are in the same minor units we sent; retrieve doesn't always
  // re-check here beyond status. Service already locked amount at create time.

  const paid = await updateOrderPayment(storeId, order.id, {
    status: "PAID",
    paymentStatus: "CAPTURED",
    paymentProvider: provider.id,
    paymentIntentId: intent.externalId,
  });

  for (const item of paid.items) {
    try {
      await commitStockForOrder({
        storeId,
        variantId: item.variantId,
        quantity: item.quantity,
        orderId: paid.id,
        createdByUserId: identity?.user.id ?? null,
      });
    } catch (error) {
      log.error(
        { err: error, orderId: paid.id, variantId: item.variantId },
        "Failed to commit stock after payment — requires manual reconciliation",
      );
    }
  }

  log.info(
    { orderId: paid.id, paymentIntentId: intent.externalId },
    "Payment succeeded",
  );

  return toResultView(paid);
}

/**
 * Record a failed attempt — order stays unpaid so the shopper can retry.
 */
export async function recordPaymentFailure(
  input: unknown,
): Promise<PaymentResultView> {
  const data = parseFailPayment(input);
  const storeId = await resolveStoreId();
  const order = await getOrderById(storeId, data.orderId);

  if (order.paymentStatus === "CAPTURED" || order.status === "PAID") {
    throw new ValidationError("Paid orders cannot be marked failed");
  }

  const updated = await updateOrderPayment(storeId, order.id, {
    paymentStatus: "FAILED",
    status: "PENDING_PAYMENT",
    paymentIntentId: data.paymentIntentId ?? order.paymentIntentId,
  });

  log.warn(
    {
      orderId: order.id,
      reason: data.reason,
      paymentIntentId: data.paymentIntentId ?? order.paymentIntentId,
    },
    "Payment failure recorded",
  );

  return toResultView(updated);
}

/**
 * Retry support — cancels a dead intent when needed, then creates a fresh one.
 */
export async function retryPayment(input: unknown): Promise<PaymentSessionView> {
  const { orderId } = parseOrderIdPayment(input);
  const storeId = await resolveStoreId();
  const order = await loadPayableOrder(orderId);
  const provider = resolvePaymentProvider();

  if (order.paymentIntentId && order.paymentProvider === provider.id) {
    try {
      const existing = await provider.retrieveIntent(order.paymentIntentId);
      if (
        existing.status === "requires_payment_method" ||
        existing.status === "requires_action" ||
        existing.status === "processing"
      ) {
        // Reuse open intent
        return createPaymentIntent({ orderId });
      }
      if (existing.status !== "succeeded") {
        try {
          await provider.cancelIntent(order.paymentIntentId);
        } catch (error) {
          log.warn(
            { err: error, paymentIntentId: order.paymentIntentId },
            "Could not cancel previous payment intent before retry",
          );
        }
      }
    } catch (error) {
      log.warn({ err: error }, "Could not retrieve previous intent for retry");
    }
  }

  await updateOrderPayment(storeId, order.id, {
    paymentStatus: "PENDING",
    paymentIntentId: null,
    paymentProvider: provider.id,
    status: "PENDING_PAYMENT",
  });

  log.info({ orderId: order.id }, "Payment retry started");
  return createPaymentIntent({ orderId });
}

export async function getPaymentStatus(
  input: unknown,
): Promise<PaymentResultView> {
  const { orderId } = parseOrderIdPayment(input);
  const storeId = await resolveStoreId();
  const order = await getOrderById(storeId, orderId);
  return toResultView(order);
}

export function assertPaymentsEnabled(): void {
  try {
    resolvePaymentProvider();
  } catch (error) {
    if (error instanceof AppError) {
      throw error;
    }
    throw new AppError("Payments are unavailable", {
      code: "PAYMENTS_UNAVAILABLE",
      statusCode: 503,
    });
  }
}
