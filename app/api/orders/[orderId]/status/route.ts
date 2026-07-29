import { updateOrderStatus } from "@/features/orders/services";
import { requireAuthenticatedIdentity } from "@/features/identity/services";
import { apiError, apiSuccess } from "@/lib/api";

type RouteContext = {
  params: Promise<{ orderId: string }>;
};

/**
 * PATCH /api/orders/:orderId/status — admin lifecycle update
 */
export async function PATCH(request: Request, context: RouteContext) {
  try {
    const identity = await requireAuthenticatedIdentity();
    const { orderId } = await context.params;
    const body = await request.json();
    const order = await updateOrderStatus(identity, orderId, body);
    return apiSuccess(order);
  } catch (error) {
    return apiError(error);
  }
}
