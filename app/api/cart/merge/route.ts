import { mergeGuestCart } from "@/features/cart/services";
import { apiError, apiSuccess } from "@/lib/api";

/**
 * POST /api/cart/merge — merge guest cart into signed-in user cart.
 */
export async function POST() {
  try {
    const cart = await mergeGuestCart();
    return apiSuccess(cart);
  } catch (error) {
    return apiError(error);
  }
}
