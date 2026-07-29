import { getCustomerOrder } from "@/features/orders/services";
import { requireAuthenticatedIdentity } from "@/features/identity/services";
import { apiError, apiSuccess } from "@/lib/api";

type RouteContext = {
  params: Promise<{ orderId: string }>;
};

/**
 * GET /api/account/orders/:orderId — customer order detail
 */
export async function GET(_request: Request, context: RouteContext) {
  try {
    const identity = await requireAuthenticatedIdentity();
    const { orderId } = await context.params;
    const order = await getCustomerOrder(identity, orderId);
    return apiSuccess(order);
  } catch (error) {
    return apiError(error);
  }
}
