import { getCustomerOrderTracking } from "@/features/orders/services";
import { requireAuthenticatedIdentity } from "@/features/identity/services";
import { apiError, apiSuccess } from "@/lib/api";

type RouteContext = {
  params: Promise<{ orderId: string }>;
};

/**
 * GET /api/account/orders/:orderId/tracking
 */
export async function GET(_request: Request, context: RouteContext) {
  try {
    const identity = await requireAuthenticatedIdentity();
    const { orderId } = await context.params;
    const tracking = await getCustomerOrderTracking(identity, orderId);
    return apiSuccess(tracking);
  } catch (error) {
    return apiError(error);
  }
}
