import { getAdminOrderTracking } from "@/features/orders/services";
import { requireAuthenticatedIdentity } from "@/features/identity/services";
import { apiError, apiSuccess } from "@/lib/api";

type RouteContext = {
  params: Promise<{ orderId: string }>;
};

/**
 * GET /api/orders/:orderId/tracking — admin tracking view
 */
export async function GET(_request: Request, context: RouteContext) {
  try {
    const identity = await requireAuthenticatedIdentity();
    const { orderId } = await context.params;
    const tracking = await getAdminOrderTracking(identity, orderId);
    return apiSuccess(tracking);
  } catch (error) {
    return apiError(error);
  }
}
