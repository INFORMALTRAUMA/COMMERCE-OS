import { featureFlags } from "@/config/feature-flags";
import type { CartLineView } from "@/features/cart/types";
import { applyDiscountRule } from "@/features/promotions/services/discount-engine";
import type {
  AppliedPromotion,
  CartLineEligibility,
} from "@/features/promotions/types";
import { parseApplyCoupon } from "@/features/promotions/validation";
import { getPrisma } from "@/lib/db";
import { AppError, ValidationError } from "@/lib/errors";
import { createLogger } from "@/lib/logging";

const log = createLogger("promotions.apply");

function assertPromotionsEnabled() {
  if (!featureFlags.promotions && !featureFlags.marketingEngine) {
    throw new AppError("Promotions are disabled", {
      code: "PROMOTIONS_DISABLED",
      statusCode: 503,
    });
  }
}

async function resolveLineCategories(
  storeId: string,
  productIds: string[],
): Promise<Map<string, string[]>> {
  if (productIds.length === 0) {
    return new Map();
  }
  const prisma = getPrisma();
  const rows = await prisma.productCategory.findMany({
    where: {
      productId: { in: productIds },
      category: { storeId },
    },
    select: { productId: true, categoryId: true },
  });
  const map = new Map<string, string[]>();
  for (const row of rows) {
    const current = map.get(row.productId) ?? [];
    current.push(row.categoryId);
    map.set(row.productId, current);
  }
  return map;
}

export async function toEligibleLines(
  storeId: string,
  lines: CartLineView[],
): Promise<CartLineEligibility[]> {
  const categoryMap = await resolveLineCategories(
    storeId,
    lines.map((line) => line.productId),
  );
  return lines.map((line) => ({
    productId: line.productId,
    lineTotalAmount: line.lineTotalAmount,
    categoryIds: categoryMap.get(line.productId) ?? [],
  }));
}

/**
 * Validate a coupon code against cart lines and return the applied discount.
 */
export async function applyCouponCode(input: {
  storeId: string;
  code: string;
  lines: CartLineView[];
  cartSubtotalAmount: number;
  userId?: string | null;
}): Promise<AppliedPromotion> {
  assertPromotionsEnabled();
  const { code } = parseApplyCoupon({ code: input.code });
  const prisma = getPrisma();
  const now = new Date();

  const coupon = await prisma.coupon.findUnique({
    where: {
      storeId_code: { storeId: input.storeId, code },
    },
    include: {
      promotion: { include: { targets: true } },
    },
  });

  if (!coupon) {
    throw new ValidationError("Invalid coupon code");
  }

  const promotion = coupon.promotion;
  if (promotion.status !== "ACTIVE") {
    throw new ValidationError("This coupon is not active");
  }
  if (promotion.startsAt && promotion.startsAt > now) {
    throw new ValidationError(
      "This coupon is scheduled to start later — clear or update Starts at in Admin → Promotions",
    );
  }
  if (promotion.endsAt && promotion.endsAt < now) {
    throw new ValidationError("This coupon has expired");
  }
  if (
    promotion.usageLimit != null &&
    promotion.usageCount >= promotion.usageLimit
  ) {
    throw new ValidationError("This coupon has reached its usage limit");
  }

  if (promotion.perCustomerLimit != null && input.userId) {
    const customerUses = await prisma.promotionRedemption.count({
      where: {
        promotionId: promotion.id,
        userId: input.userId,
      },
    });
    if (customerUses >= promotion.perCustomerLimit) {
      throw new ValidationError(
        "You have already used this coupon the maximum number of times",
      );
    }
  }

  const eligibleLines = await toEligibleLines(input.storeId, input.lines);
  const applied = applyDiscountRule(
    {
      promotionId: promotion.id,
      promotionName: promotion.name,
      couponCode: coupon.code,
      discountType: promotion.discountType,
      discountValue: promotion.discountValue,
      maxDiscountAmount: promotion.maxDiscountAmount,
      minSubtotalAmount: promotion.minSubtotalAmount,
      targets: promotion.targets.map((target) => ({
        targetType: target.targetType,
        productId: target.productId,
        categoryId: target.categoryId,
      })),
    },
    eligibleLines,
    input.cartSubtotalAmount,
  );

  if (!applied) {
    if (
      promotion.minSubtotalAmount != null &&
      input.cartSubtotalAmount < promotion.minSubtotalAmount
    ) {
      throw new ValidationError(
        `Minimum order of ${promotion.minSubtotalAmount} required for this coupon`,
      );
    }
    throw new ValidationError(
      "This coupon does not apply to items in your cart",
    );
  }

  log.info(
    {
      promotionId: promotion.id,
      code: coupon.code,
      discountAmount: applied.discountAmount,
    },
    "Coupon applied",
  );

  return applied;
}

/**
 * Persist redemption + increment usage after a successful order create.
 */
export async function recordPromotionRedemption(input: {
  storeId: string;
  orderId: string;
  userId: string | null;
  applied: AppliedPromotion;
}): Promise<void> {
  assertPromotionsEnabled();
  const prisma = getPrisma();

  await prisma.$transaction(async (tx) => {
    const promotion = await tx.promotion.findUnique({
      where: { id: input.applied.promotionId },
    });
    if (!promotion) {
      throw new ValidationError("Promotion no longer exists");
    }
    if (
      promotion.usageLimit != null &&
      promotion.usageCount >= promotion.usageLimit
    ) {
      throw new ValidationError("This coupon has reached its usage limit");
    }

    await tx.promotionRedemption.create({
      data: {
        storeId: input.storeId,
        promotionId: input.applied.promotionId,
        orderId: input.orderId,
        userId: input.userId,
        couponCode: input.applied.couponCode,
        discountAmount: input.applied.discountAmount,
      },
    });

    await tx.promotion.update({
      where: { id: input.applied.promotionId },
      data: { usageCount: { increment: 1 } },
    });
  });

  log.info(
    { orderId: input.orderId, promotionId: input.applied.promotionId },
    "Promotion redemption recorded",
  );
}
