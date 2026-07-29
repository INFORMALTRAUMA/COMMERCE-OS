import { cancelOrder } from "@/features/orders/services";
import { requireAuthenticatedIdentity } from "@/features/identity/services";
import { apiError, apiSuccess } from "@/lib/api";

type RouteContext = {
  params: Promise<{ orderId: string }>;
};

/**
 * POST /api/orders/:orderId/cancel — admin cancel
 */
export async function POST(request: Request, context: RouteContext) {
  try {
    const identity = await requireAuthenticatedIdentity();
    const { orderId } = await context.params;
    const body = await request.json().catch(() => ({}));
    const order = await cancelOrder(identity, orderId, body, { asAdmin: true });
    return apiSuccess(order);
  } catch (error) {
    return apiError(error);
  }
}
