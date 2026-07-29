import type { Prisma } from "@/generated/prisma/client";

import { getPrisma } from "@/lib/db";

/**
 * Category repository — Prisma data access only.
 * No auth / permission / business rules (Architecture Context).
 */

export type CategoryWithCounts = Prisma.CategoryGetPayload<{
  include: {
    _count: {
      select: {
        products: true;
        children: true;
      };
    };
  };
}>;

const categoryInclude = {
  _count: {
    select: {
      products: true,
      children: {
        where: { deletedAt: null },
      },
    },
  },
} satisfies Prisma.CategoryInclude;

export async function findCategories(
  where: Prisma.CategoryWhereInput,
  options?: {
    skip?: number;
    take?: number;
    orderBy?: Prisma.CategoryOrderByWithRelationInput[];
  },
): Promise<CategoryWithCounts[]> {
  const prisma = getPrisma();
  return prisma.category.findMany({
    where,
    include: categoryInclude,
    orderBy: options?.orderBy ?? [
      { sortOrder: "asc" },
      { name: "asc" },
    ],
    skip: options?.skip,
    take: options?.take,
  });
}

export async function countCategories(
  where: Prisma.CategoryWhereInput,
): Promise<number> {
  const prisma = getPrisma();
  return prisma.category.count({ where });
}

export async function findCategoryById(
  storeId: string,
  categoryId: string,
  options?: { includeDeleted?: boolean },
): Promise<CategoryWithCounts | null> {
  const prisma = getPrisma();
  return prisma.category.findFirst({
    where: {
      id: categoryId,
      storeId,
      ...(options?.includeDeleted ? {} : { deletedAt: null }),
    },
    include: categoryInclude,
  });
}

export async function findCategoryBySlug(
  storeId: string,
  slug: string,
  excludeId?: string,
): Promise<{ id: string } | null> {
  const prisma = getPrisma();
  return prisma.category.findFirst({
    where: {
      storeId,
      slug,
      deletedAt: null,
      ...(excludeId ? { NOT: { id: excludeId } } : {}),
    },
    select: { id: true },
  });
}

export async function createCategory(
  data: Prisma.CategoryCreateInput,
): Promise<CategoryWithCounts> {
  const prisma = getPrisma();
  return prisma.category.create({
    data,
    include: categoryInclude,
  });
}

export async function updateCategory(
  categoryId: string,
  data: Prisma.CategoryUpdateInput,
): Promise<CategoryWithCounts> {
  const prisma = getPrisma();
  return prisma.category.update({
    where: { id: categoryId },
    data,
    include: categoryInclude,
  });
}

export async function softDeleteCategoryTree(
  storeId: string,
  categoryIds: string[],
  slugUpdates: Array<{ id: string; slug: string }>,
): Promise<void> {
  const prisma = getPrisma();
  const now = new Date();

  await prisma.$transaction(async (tx) => {
    for (const update of slugUpdates) {
      await tx.category.update({
        where: { id: update.id },
        data: {
          slug: update.slug,
          deletedAt: now,
          isActive: false,
          parentId: null,
          imageUrl: null,
          imageStorageKey: null,
          imageAlt: null,
        },
      });
    }

    await tx.category.updateMany({
      where: {
        storeId,
        id: { in: categoryIds },
        deletedAt: null,
      },
      data: {
        deletedAt: now,
        isActive: false,
        parentId: null,
        imageUrl: null,
        imageStorageKey: null,
        imageAlt: null,
      },
    });
  });
}

export async function updateSortOrders(
  updates: Array<{ id: string; sortOrder: number }>,
): Promise<void> {
  const prisma = getPrisma();
  await prisma.$transaction(
    updates.map((update) =>
      prisma.category.update({
        where: { id: update.id },
        data: { sortOrder: update.sortOrder },
      }),
    ),
  );
}

export async function listDescendantIds(
  storeId: string,
  rootId: string,
): Promise<string[]> {
  const prisma = getPrisma();
  const all = await prisma.category.findMany({
    where: { storeId, deletedAt: null },
    select: { id: true, parentId: true },
  });

  const childrenByParent = new Map<string | null, string[]>();
  for (const row of all) {
    const key = row.parentId;
    const list = childrenByParent.get(key) ?? [];
    list.push(row.id);
    childrenByParent.set(key, list);
  }

  const result: string[] = [];
  const stack = [...(childrenByParent.get(rootId) ?? [])];

  while (stack.length > 0) {
    const current = stack.pop()!;
    result.push(current);
    const kids = childrenByParent.get(current) ?? [];
    stack.push(...kids);
  }

  return result;
}

export async function nextSortOrder(
  storeId: string,
  parentId: string | null,
): Promise<number> {
  const prisma = getPrisma();
  const last = await prisma.category.findFirst({
    where: {
      storeId,
      parentId,
      deletedAt: null,
    },
    orderBy: { sortOrder: "desc" },
    select: { sortOrder: true },
  });

  return (last?.sortOrder ?? -1) + 1;
}

export async function setProductCategoryLinks(
  productId: string,
  categoryIds: string[],
): Promise<void> {
  const prisma = getPrisma();
  await prisma.$transaction(async (tx) => {
    await tx.productCategory.deleteMany({ where: { productId } });
    if (categoryIds.length === 0) {
      return;
    }
    await tx.productCategory.createMany({
      data: categoryIds.map((categoryId) => ({
        productId,
        categoryId,
      })),
    });
  });
}

export async function findActiveCategoryIds(
  storeId: string,
  categoryIds: string[],
): Promise<string[]> {
  if (categoryIds.length === 0) {
    return [];
  }

  const prisma = getPrisma();
  const rows = await prisma.category.findMany({
    where: {
      storeId,
      id: { in: categoryIds },
      deletedAt: null,
    },
    select: { id: true },
  });

  return rows.map((row) => row.id);
}

export async function findProductCategoryIds(
  productId: string,
): Promise<string[]> {
  const prisma = getPrisma();
  const rows = await prisma.productCategory.findMany({
    where: {
      productId,
      category: { deletedAt: null },
    },
    select: { categoryId: true },
  });
  return rows.map((row) => row.categoryId);
}
