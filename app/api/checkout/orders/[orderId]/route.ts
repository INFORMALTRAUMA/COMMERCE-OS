import { getCheckoutOrder } from "@/features/checkout/services";
import { apiError, apiSuccess } from "@/lib/api";

type RouteContext = {
  params: Promise<{ orderId: string }>;
};

/**
 * GET /api/checkout/orders/:orderId — confirmation payload.
 */
export async function GET(_request: Request, context: RouteContext) {
  try {
    const { orderId } = await context.params;
    const order = await getCheckoutOrder(orderId);
    return apiSuccess(order);
  } catch (error) {
    return apiError(error);
  }
}
