import { reorderCategories } from "@/features/catalog/services/category.service";
import { requireAuthenticatedIdentity } from "@/features/identity/services";
import { apiError, apiSuccess } from "@/lib/api";

/**
 * POST /api/categories/reorder — sibling sort order
 */
export async function POST(request: Request) {
  try {
    const identity = await requireAuthenticatedIdentity();
    const body: unknown = await request.json();
    const tree = await reorderCategories(identity, body);
    return apiSuccess({ tree });
  } catch (error) {
    return apiError(error);
  }
}
