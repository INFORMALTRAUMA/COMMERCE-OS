import {
  listPublicCategories,
  listPublicCategoryTree,
} from "@/features/catalog/services/storefront-catalog.service";
import { apiError, apiSuccess } from "@/lib/api";

/**
 * GET /api/catalog/categories — public active categories.
 */
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    if (searchParams.get("tree") === "1") {
      const tree = await listPublicCategoryTree();
      return apiSuccess({ tree });
    }
    const items = await listPublicCategories();
    return apiSuccess({ items });
  } catch (error) {
    return apiError(error);
  }
}
