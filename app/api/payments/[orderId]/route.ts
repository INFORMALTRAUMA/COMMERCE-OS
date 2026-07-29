import { getPaymentStatus } from "@/features/payments/services";
import { apiError, apiSuccess } from "@/lib/api";

type RouteContext = {
  params: Promise<{ orderId: string }>;
};

/**
 * GET /api/payments/:orderId — payment status for an order.
 */
export async function GET(_request: Request, context: RouteContext) {
  try {
    const { orderId } = await context.params;
    const result = await getPaymentStatus({ orderId });
    return apiSuccess(result);
  } catch (error) {
    return apiError(error);
  }
}
