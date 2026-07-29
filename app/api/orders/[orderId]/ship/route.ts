import { shipOrder } from "@/features/orders/services";
import { requireAuthenticatedIdentity } from "@/features/identity/services";
import { apiError, apiSuccess } from "@/lib/api";

type RouteContext = {
  params: Promise<{ orderId: string }>;
};

/**
 * POST /api/orders/:orderId/ship — create shipment + mark SHIPPED
 */
export async function POST(request: Request, context: RouteContext) {
  try {
    const identity = await requireAuthenticatedIdentity();
    const { orderId } = await context.params;
    const body = await request.json();
    const result = await shipOrder(identity, orderId, body);
    return apiSuccess(result);
  } catch (error) {
    return apiError(error);
  }
}
