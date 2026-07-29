import { listInventory } from "@/features/inventory/services";
import { requireAuthenticatedIdentity } from "@/features/identity/services";
import { apiError, apiSuccess } from "@/lib/api";

/**
 * GET /api/inventory — list stock levels
 */
export async function GET(request: Request) {
  try {
    const identity = await requireAuthenticatedIdentity();
    const { searchParams } = new URL(request.url);

    const result = await listInventory(identity, {
      query: searchParams.get("query") ?? undefined,
      warehouseId: searchParams.get("warehouseId") ?? undefined,
      lowStockOnly: searchParams.get("lowStockOnly") ?? undefined,
      page: searchParams.get("page") ?? undefined,
      pageSize: searchParams.get("pageSize") ?? undefined,
    });

    return apiSuccess(result);
  } catch (error) {
    return apiError(error);
  }
}
