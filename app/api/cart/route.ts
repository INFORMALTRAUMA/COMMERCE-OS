import {
  addCartItem,
  clearCart,
  getCart,
} from "@/features/cart/services";
import { apiError, apiSuccess } from "@/lib/api";

/**
 * GET /api/cart — current guest or user cart.
 * DELETE /api/cart — clear all lines.
 */
export async function GET() {
  try {
    const cart = await getCart();
    return apiSuccess(cart);
  } catch (error) {
    return apiError(error);
  }
}

export async function DELETE() {
  try {
    const cart = await clearCart();
    return apiSuccess(cart);
  } catch (error) {
    return apiError(error);
  }
}

/**
 * POST /api/cart — add item (alias for /api/cart/items).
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
