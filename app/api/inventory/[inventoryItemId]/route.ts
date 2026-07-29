import {
  getInventoryItem,
  listInventoryHistory,
  setStock,
  updateInventorySettings,
} from "@/features/inventory/services";
import { requireAuthenticatedIdentity } from "@/features/identity/services";
import { apiError, apiSuccess } from "@/lib/api";

type RouteContext = {
  params: Promise<{ inventoryItemId: string }>;
};

/**
 * GET /api/inventory/:inventoryItemId
 * PATCH — settings or set on-hand via body.mode
 */
export async function GET(request: Request, context: RouteContext) {
  try {
    const { inventoryItemId } = await context.params;
    const identity = await requireAuthenticatedIdentity();
    const { searchParams } = new URL(request.url);

    if (searchParams.get("history") === "1") {
      const history = await listInventoryHistory(identity, inventoryItemId);
      return apiSuccess({ items: history });
    }

    const item = await getInventoryItem(identity, inventoryItemId);
    return apiSuccess(item);
  } catch (error) {
    return apiError(error);
  }
}

export async function PATCH(request: Request, context: RouteContext) {
  try {
    const { inventoryItemId } = await context.params;
    const identity = await requireAuthenticatedIdentity();
    const body = (await request.json()) as Record<string, unknown>;

    if (body.mode === "set") {
      const item = await setStock(identity, inventoryItemId, body);
      return apiSuccess(item);
    }

    if (body.mode === "settings") {
      const item = await updateInventorySettings(
        identity,
        inventoryItemId,
        body,
      );
      return apiSuccess(item);
    }

    const item = await updateInventorySettings(identity, inventoryItemId, body);
    return apiSuccess(item);
  } catch (error) {
    return apiError(error);
  }
}
