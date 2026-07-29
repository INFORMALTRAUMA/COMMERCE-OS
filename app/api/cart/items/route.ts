import { addCartItem } from "@/features/cart/services";
import { apiError, apiSuccess } from "@/lib/api";

/**
 * POST /api/cart/items — add or increase a variant line.
 */
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const cart = await addCartItem(body);
    return apiSuccess(cart, 201);
  } catch (error) {
    return apiError(error);
  }
}
