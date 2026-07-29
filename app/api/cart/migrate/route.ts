import { migrateLegacyCartItems } from "@/features/cart/services";
import { apiError, apiSuccess } from "@/lib/api";

/**
 * POST /api/cart/migrate — one-shot localStorage → server cart.
 */
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const cart = await migrateLegacyCartItems(body);
    return apiSuccess(cart);
  } catch (error) {
    return apiError(error);
  }
}
