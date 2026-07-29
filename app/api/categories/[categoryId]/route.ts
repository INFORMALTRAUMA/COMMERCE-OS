import {
  deleteCategory,
  getCategoryById,
  updateCategory,
} from "@/features/catalog/services/category.service";
import { requireAuthenticatedIdentity } from "@/features/identity/services";
import { apiError, apiSuccess } from "@/lib/api";
import { HTTP_STATUS } from "@/config/constants";

type RouteContext = {
  params: Promise<{ categoryId: string }>;
};

/**
 * GET/PATCH/DELETE /api/categories/:categoryId
 */
export async function GET(_request: Request, context: RouteContext) {
  try {
    const { categoryId } = await context.params;
    const identity = await requireAuthenticatedIdentity();
    const category = await getCategoryById(identity, categoryId);
    return apiSuccess(category);
  } catch (error) {
    return apiError(error);
  }
}

export async function PATCH(request: Request, context: RouteContext) {
  try {
    const { categoryId } = await context.params;
    const identity = await requireAuthenticatedIdentity();
    const body: unknown = await request.json();
    const category = await updateCategory(identity, categoryId, body);
    return apiSuccess(category);
  } catch (error) {
    return apiError(error);
  }
}

export async function DELETE(_request: Request, context: RouteContext) {
  try {
    const { categoryId } = await context.params;
    const identity = await requireAuthenticatedIdentity();
    await deleteCategory(identity, categoryId);
    return apiSuccess({ deleted: true }, HTTP_STATUS.OK);
  } catch (error) {
    return apiError(error);
  }
}
