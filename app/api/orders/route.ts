import { listAdminOrders } from "@/features/orders/services";
import { requireAuthenticatedIdentity } from "@/features/identity/services";
import { apiError, apiSuccess } from "@/lib/api";

/**
 * GET /api/orders — admin order list
 */
export async function GET(request: Request) {
  try {
    const identity = await requireAuthenticatedIdentity();
    const { searchParams } = new URL(request.url);

    const result = await listAdminOrders(identity, {
      query: searchParams.get("query") ?? undefined,
      status: searchParams.get("status") ?? undefined,
      page: searchParams.get("page") ?? undefined,
      pageSize: searchParams.get("pageSize") ?? undefined,
    });

    return apiSuccess(result);
  } catch (error) {
    return apiError(error);
  }
}
