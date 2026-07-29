import { featureFlags } from "@/config/feature-flags";
import { getAuthenticatedIdentity } from "@/features/identity/services";
import { ensureDeploymentStore } from "@/features/identity/services/store.service";
import { getOrderById } from "@/features/orders/services";
import { markMockPaymentSucceeded } from "@/features/payments/providers/mock.provider";
import { resolvePaymentProvider } from "@/features/payments/providers/resolve-provider";
import { parseConfirmPayment } from "@/features/payments/validation";
import { apiError, apiSuccess } from "@/lib/api";
import { AppError, ValidationError } from "@/lib/errors";

/**
 * POST /api/payments/mock/complete — mark a mock intent succeeded (dev/test only).
 */
export async function POST(request: Request) {
  try {
    if (!featureFlags.payments) {
      throw new AppError("Payments are disabled", {
        code: "PAYMENTS_DISABLED",
        statusCode: 503,
      });
    }

    const provider = resolvePaymentProvider();
    if (provider.id !== "mock") {
      throw new ValidationError(
        "Mock complete is only available when PAYMENT_PROVIDER=mock",
      );
    }

    const body = await request.json();
    const data = parseConfirmPayment(body);

    const identity = await getAuthenticatedIdentity();
    const storeId = identity
      ? identity.membership.store.id
      : (await ensureDeploymentStore()).id;
    const order = await getOrderById(storeId, data.orderId);
    const intentId = data.paymentIntentId ?? order.paymentIntentId;
    if (!intentId) {
      throw new ValidationError("Missing payment intent");
    }
    if (order.paymentProvider && order.paymentProvider !== "mock") {
      throw new ValidationError("Payment provider mismatch");
    }

    const intent = markMockPaymentSucceeded(intentId);
    return apiSuccess({
      paymentIntentId: intent.externalId,
      status: intent.status,
    });
  } catch (error) {
    return apiError(error);
  }
}
