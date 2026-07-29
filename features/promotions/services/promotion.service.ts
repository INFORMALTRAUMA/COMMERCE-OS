import type {
  Coupon,
  Prisma,
  Promotion,
  PromotionTarget,
} from "@/generated/prisma/client";

import { PAGINATION, PERMISSIONS } from "@/config/constants";
import { featureFlags } from "@/config/feature-flags";
import type { AuthenticatedIdentity } from "@/features/identity/types";
import { assertPromotionPermission } from "@/features/promotions/services/promotion-permissions";
import type {
  PromotionListResult,
  PromotionView,
} from "@/features/promotions/types";
import {
  parseCreatePromotion,
  parseListPromotions,
  parsePromotionId,
  parseUpdatePromotion,
} from "@/features/promotions/validation";
import { getPrisma } from "@/lib/db";
import { AppError, ConflictError, NotFoundError } from "@/lib/errors";
import { createLogger } from "@/lib/logging";

const log = createLogger("promotions.service");

type PromotionRecord = Promotion & {
  coupon: Coupon | null;
  targets: PromotionTarget[];
};

function assertPromotionsEnabled() {
  if (!featureFlags.promotions && !featureFlags.marketingEngine) {
    throw new AppError("Promotions are disabled", {
      code: "PROMOTIONS_DISABLED",
      statusCode: 503,
    });
  }
}

export function toPromotionView(record: PromotionRecord): PromotionView {
  return {
    id: record.id,
    storeId: record.storeId,
    name: record.name,
    description: record.description,
    kind: record.kind,
    status: record.status,
    discountType: record.discountType,
    discountValue: record.discountValue,
    maxDiscountAmount: record.maxDiscountAmount,
    startsAt: record.startsAt?.toISOString() ?? null,
    endsAt: record.endsAt?.toISOString() ?? null,
    usageLimit: record.usageLimit,
    usageCount: record.usageCount,
    perCustomerLimit: record.perCustomerLimit,
    minSubtotalAmount: record.minSubtotalAmount,
    stackable: record.stackable,
    priority: record.priority,
    couponCode: record.coupon?.code ?? null,
    targets: record.targets.map((target) => ({
      id: target.id,
      targetType: target.targetType,
      productId: target.productId,
      categoryId: target.categoryId,
    })),
    createdAt: record.createdAt.toISOString(),
    updatedAt: record.updatedAt.toISOString(),
  };
}

const promotionInclude = {
  coupon: true,
  targets: true,
} as const;

export async function listPromotions(
  identity: AuthenticatedIdentity,
  input: unknown = {},
): Promise<PromotionListResult> {
  assertPromotionsEnabled();
  assertPromotionPermission(
    identity.membership.role,
    PERMISSIONS.COUPON_VIEW,
  );
  const filters = parseListPromotions(input);
  const prisma = getPrisma();
  const storeId = identity.membership.store.id;
  const page = filters.page || PAGINATION.DEFAULT_PAGE;
  const pageSize = filters.pageSize || PAGINATION.DEFAULT_PAGE_SIZE;

  const where: Prisma.PromotionWhereInput = {
    storeId,
    ...(filters.status ? { status: filters.status } : {}),
    ...(filters.query
      ? {
          OR: [
            { name: { contains: filters.query, mode: "insensitive" } },
            {
              coupon: {
                code: { contains: filters.query.toUpperCase(), mode: "insensitive" },
              },
            },
          ],
        }
      : {}),
  };

  const [total, rows] = await Promise.all([
    prisma.promotion.count({ where }),
    prisma.promotion.findMany({
      where,
      include: promotionInclude,
      orderBy: [{ priority: "desc" }, { updatedAt: "desc" }],
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
  ]);

  return {
    items: rows.map(toPromotionView),
    page,
    pageSize,
    total,
    totalPages: Math.max(1, Math.ceil(total / pageSize)),
  };
}

export async function getPromotion(
  identity: AuthenticatedIdentity,
  promotionId: string,
): Promise<PromotionView> {
  assertPromotionsEnabled();
  assertPromotionPermission(
    identity.membership.role,
    PERMISSIONS.COUPON_VIEW,
  );
  const id = parsePromotionId(promotionId);
  const prisma = getPrisma();
  const record = await prisma.promotion.findFirst({
    where: { id, storeId: identity.membership.store.id },
    include: promotionInclude,
  });
  if (!record) {
    throw new NotFoundError("Promotion not found");
  }
  return toPromotionView(record);
}

export async function createPromotion(
  identity: AuthenticatedIdentity,
  input: unknown,
): Promise<PromotionView> {
  assertPromotionsEnabled();
  assertPromotionPermission(
    identity.membership.role,
    PERMISSIONS.COUPON_EDIT,
  );
  const data = parseCreatePromotion(input);
  const prisma = getPrisma();
  const storeId = identity.membership.store.id;

  if (data.kind === "COUPON" && data.couponCode) {
    const existing = await prisma.coupon.findUnique({
      where: { storeId_code: { storeId, code: data.couponCode } },
    });
    if (existing) {
      throw new ConflictError("Coupon code already exists");
    }
  }

  const record = await prisma.promotion.create({
    data: {
      storeId,
      name: data.name,
      description: data.description,
      kind: data.kind,
      status: data.status,
      discountType: data.discountType,
      discountValue: data.discountValue,
      maxDiscountAmount: data.maxDiscountAmount,
      startsAt: data.startsAt,
      endsAt: data.endsAt,
      usageLimit: data.usageLimit,
      perCustomerLimit: data.perCustomerLimit,
      minSubtotalAmount: data.minSubtotalAmount,
      stackable: data.stackable,
      priority: data.priority,
      ...(data.kind === "COUPON" && data.couponCode
        ? {
            coupon: {
              create: { storeId, code: data.couponCode },
            },
          }
        : {}),
      targets: {
        create: data.targets.map((target) => ({
          targetType: target.targetType,
          productId: target.productId,
          categoryId: target.categoryId,
        })),
      },
    },
    include: promotionInclude,
  });

  log.info({ promotionId: record.id, storeId }, "Promotion created");
  return toPromotionView(record);
}

export async function updatePromotion(
  identity: AuthenticatedIdentity,
  promotionId: string,
  input: unknown,
): Promise<PromotionView> {
  assertPromotionsEnabled();
  assertPromotionPermission(
    identity.membership.role,
    PERMISSIONS.COUPON_EDIT,
  );
  const id = parsePromotionId(promotionId);
  const data = parseUpdatePromotion(input);
  const prisma = getPrisma();
  const storeId = identity.membership.store.id;

  const existing = await prisma.promotion.findFirst({
    where: { id, storeId },
    include: promotionInclude,
  });
  if (!existing) {
    throw new NotFoundError("Promotion not found");
  }

  if (data.couponCode) {
    const clash = await prisma.coupon.findFirst({
      where: {
        storeId,
        code: data.couponCode,
        NOT: { promotionId: id },
      },
    });
    if (clash) {
      throw new ConflictError("Coupon code already exists");
    }
  }

  const record = await prisma.$transaction(async (tx) => {
    if (data.targets) {
      await tx.promotionTarget.deleteMany({ where: { promotionId: id } });
      await tx.promotionTarget.createMany({
        data: data.targets.map((target) => ({
          promotionId: id,
          targetType: target.targetType,
          productId: target.productId,
          categoryId: target.categoryId,
        })),
      });
    }

    const kind = data.kind ?? existing.kind;
    if (kind === "COUPON" && data.couponCode !== undefined) {
      if (data.couponCode) {
        if (existing.coupon) {
          await tx.coupon.update({
            where: { id: existing.coupon.id },
            data: { code: data.couponCode },
          });
        } else {
          await tx.coupon.create({
            data: { storeId, promotionId: id, code: data.couponCode },
          });
        }
      } else if (existing.coupon) {
        await tx.coupon.delete({ where: { id: existing.coupon.id } });
      }
    }

    return tx.promotion.update({
      where: { id },
      data: {
        ...(data.name !== undefined ? { name: data.name } : {}),
        ...(data.description !== undefined
          ? { description: data.description }
          : {}),
        ...(data.kind !== undefined ? { kind: data.kind } : {}),
        ...(data.status !== undefined ? { status: data.status } : {}),
        ...(data.discountType !== undefined
          ? { discountType: data.discountType }
          : {}),
        ...(data.discountValue !== undefined
          ? { discountValue: data.discountValue }
          : {}),
        ...(data.maxDiscountAmount !== undefined
          ? { maxDiscountAmount: data.maxDiscountAmount }
          : {}),
        ...(data.startsAt !== undefined ? { startsAt: data.startsAt } : {}),
        ...(data.endsAt !== undefined ? { endsAt: data.endsAt } : {}),
        ...(data.usageLimit !== undefined ? { usageLimit: data.usageLimit } : {}),
        ...(data.perCustomerLimit !== undefined
          ? { perCustomerLimit: data.perCustomerLimit }
          : {}),
        ...(data.minSubtotalAmount !== undefined
          ? { minSubtotalAmount: data.minSubtotalAmount }
          : {}),
        ...(data.stackable !== undefined ? { stackable: data.stackable } : {}),
        ...(data.priority !== undefined ? { priority: data.priority } : {}),
      },
      include: promotionInclude,
    });
  });

  log.info({ promotionId: id }, "Promotion updated");
  return toPromotionView(record);
}

export async function archivePromotion(
  identity: AuthenticatedIdentity,
  promotionId: string,
): Promise<PromotionView> {
  return updatePromotion(identity, promotionId, { status: "ARCHIVED" });
}
