import { reserveStock } from "@/features/inventory/services";
import { requireAuthenticatedIdentity } from "@/features/identity/services";
import { apiError, apiSuccess } from "@/lib/api";

type RouteContext = {
  params: Promise<{ inventoryItemId: string }>;
};

/**
 * POST /api/inventory/:inventoryItemId/reserve
 */
export async function POST(request: Request, context: RouteContext) {
  try {
    const { inventoryItemId } = await context.params;
    const identity = await requireAuthenticatedIdentity();
    const body: unknown = await request.json();
    const item = await reserveStock(identity, inventoryItemId, body);
    return apiSuccess(item);
  } catch (error) {
    return apiError(error);
  }
}
