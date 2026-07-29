import { deleteProduct, getProductById, updateProduct } from "@/features/catalog/services";
import { requireAuthenticatedIdentity } from "@/features/identity/services";
import { apiError, apiSuccess } from "@/lib/api";
import { HTTP_STATUS } from "@/config/constants";

type RouteContext = {
  params: Promise<{ productId: string }>;
};

/**
 * GET/PATCH/DELETE /api/products/:productId
 */
export async function GET(_request: Request, context: RouteContext) {
  try {
    const { productId } = await context.params;
    const identity = await requireAuthenticatedIdentity();
    const product = await getProductById(identity, productId);
    return apiSuccess(product);
  } catch (error) {
    return apiError(error);
  }
}

export async function PATCH(request: Request, context: RouteContext) {
  try {
    const { productId } = await context.params;
    const identity = await requireAuthenticatedIdentity();
    const body: unknown = await request.json();
    const product = await updateProduct(identity, productId, body);
    return apiSuccess(product);
  } catch (error) {
    return apiError(error);
  }
}

export async function DELETE(_request: Request, context: RouteContext) {
  try {
    const { productId } = await context.params;
    const identity = await requireAuthenticatedIdentity();
    await deleteProduct(identity, productId);
    return apiSuccess({ deleted: true }, HTTP_STATUS.OK);
  } catch (error) {
    return apiError(error);
  }
}
