import { HTTP_STATUS } from "@/config/constants";
import {
  createCategory,
  listCategories,
  listCategoryTree,
} from "@/features/catalog/services/category.service";
import { requireAuthenticatedIdentity } from "@/features/identity/services";
import { apiError, apiSuccess } from "@/lib/api";

/**
 * GET /api/categories — list (flat) or tree via ?tree=1
 * POST /api/categories — create
 */
export async function GET(request: Request) {
  try {
    const identity = await requireAuthenticatedIdentity();
    const { searchParams } = new URL(request.url);

    if (searchParams.get("tree") === "1") {
      const tree = await listCategoryTree(identity, {
        query: searchParams.get("query") ?? undefined,
        isActive:
          searchParams.get("isActive") === null
            ? undefined
            : searchParams.get("isActive") === "true",
      });
      return apiSuccess({ tree });
    }

    const result = await listCategories(identity, {
      query: searchParams.get("query") ?? undefined,
      parentId: searchParams.get("parentId") ?? undefined,
      isActive: searchParams.get("isActive") ?? undefined,
      includeDeleted: searchParams.get("includeDeleted") ?? undefined,
      page: searchParams.get("page") ?? undefined,
      pageSize: searchParams.get("pageSize") ?? undefined,
    });

    return apiSuccess(result);
  } catch (error) {
    return apiError(error);
  }
}

export async function POST(request: Request) {
  try {
    const identity = await requireAuthenticatedIdentity();
    const body: unknown = await request.json();
    const category = await createCategory(identity, body);
    return apiSuccess(category, HTTP_STATUS.CREATED);
  } catch (error) {
    return apiError(error);
  }
}
