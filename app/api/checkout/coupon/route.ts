import { getCart } from "@/features/cart/services";
import { getAuthenticatedIdentity } from "@/features/identity/services";
import { ensureDeploymentStore } from "@/features/identity/services/store.service";
import { applyCouponCode } from "@/features/promotions/services";
import { apiError, apiSuccess } from "@/lib/api";

/**
 * POST /api/checkout/coupon — validate coupon against current cart.
 */
export async function POST(request: Request) {
  try {
    const body: unknown = await request.json();
    const cart = await getCart();
    const identity = await getAuthenticatedIdentity();
    const storeId = identity
      ? identity.membership.store.id
      : (await ensureDeploymentStore()).id;

    const applied = await applyCouponCode({
      storeId,
      code: (body as { code?: string })?.code ?? "",
      lines: cart.lines,
      cartSubtotalAmount: cart.totals.subtotalAmount,
      userId: identity?.user.id ?? null,
    });

    return apiSuccess(applied);
  } catch (error) {
    return apiError(error);
  }
}
