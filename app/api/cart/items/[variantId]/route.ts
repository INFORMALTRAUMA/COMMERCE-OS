import { removeCartItem, updateCartItem } from "@/features/cart/services";
import { apiError, apiSuccess } from "@/lib/api";

type RouteContext = {
  params: Promise<{ variantId: string }>;
};

/**
 * PATCH /api/cart/items/:variantId — set quantity (0 removes).
 * DELETE /api/cart/items/:variantId — remove line.
 */
export async function PATCH(request: Request, context: RouteContext) {
  try {
    const { variantId } = await context.params;
    const body = await request.json();
    const cart = await updateCartItem(variantId, body);
    return apiSuccess(cart);
  } catch (error) {
    return apiError(error);
  }
}

export async function DELETE(_request: Request, context: RouteContext) {
  try {
    const { variantId } = await context.params;
    const cart = await removeCartItem(variantId);
    return apiSuccess(cart);
  } catch (error) {
    return apiError(error);
  }
}
