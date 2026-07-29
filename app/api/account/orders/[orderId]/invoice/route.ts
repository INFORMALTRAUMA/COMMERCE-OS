import { getOrderInvoice } from "@/features/orders/services";
import { requireAuthenticatedIdentity } from "@/features/identity/services";
import { apiError, apiSuccess } from "@/lib/api";

type RouteContext = {
  params: Promise<{ orderId: string }>;
};

/**
 * GET /api/account/orders/:orderId/invoice — customer invoice
 */
export async function GET(_request: Request, context: RouteContext) {
  try {
    const identity = await requireAuthenticatedIdentity();
    const { orderId } = await context.params;
    const invoice = await getOrderInvoice(identity, orderId, {
      asAdmin: false,
    });
    return apiSuccess(invoice);
  } catch (error) {
    return apiError(error);
  }
}
