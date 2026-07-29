import { getAdminOrder } from "@/features/orders/services";
import { requireAuthenticatedIdentity } from "@/features/identity/services";
import { apiError, apiSuccess } from "@/lib/api";

type RouteContext = {
  params: Promise<{ orderId: string }>;
};

/**
 * GET /api/orders/:orderId — admin order detail
 */
export async function GET(_request: Request, context: RouteContext) {
  try {
    const identity = await requireAuthenticatedIdentity();
    const { orderId } = await context.params;
    const order = await getAdminOrder(identity, orderId);
    return apiSuccess(order);
  } catch (error) {
    return apiError(error);
  }
}
