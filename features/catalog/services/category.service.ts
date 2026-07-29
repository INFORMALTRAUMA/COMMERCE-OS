import type { Prisma } from "@/generated/prisma/client";

import { PAGINATION, PERMISSIONS } from "@/config/constants";
import {
  slugifyCategoryName,
  softDeletedSlug,
  wouldCreateCategoryCycle,
} from "@/features/catalog/lib/category-helpers";
import * as categoryRepository from "@/features/catalog/repositories/category.repository";
import {
  toCategory,
  toCategoryListItem,
  toCategoryTree,
} from "@/features/catalog/services/category-mapper";
import { assertCategoryPermission } from "@/features/catalog/services/category-permissions";
import { assertProductPermission } from "@/features/catalog/services/product-permissions";
import type {
  Category,
  CategoryListItem,
  CategoryTreeNode,
} from "@/features/catalog/types";
import {
  categoryIdSchema,
  parseCreateCategory,
  parseListCategories,
  parseReorderCategories,
  parseSetProductCategories,
  parseUpdateCategory,
} from "@/features/catalog/validation/category";
import type { AuthenticatedIdentity } from "@/features/identity/types";
import {
  deleteMedia,
  listMediaForEntity,
  uploadMedia,
} from "@/features/media/services/media.service";
import { getPrisma } from "@/lib/db";
import { ConflictError, NotFoundError, ValidationError } from "@/lib/errors";
import { createLogger } from "@/lib/logging";
import type { PaginatedResult } from "@/types";

const log = createLogger("catalog.category");

async function ensureUniqueSlug(
  storeId: string,
  slug: string,
  excludeCategoryId?: string,
): Promise<string> {
  let candidate = slug || "category";
  let attempt = 0;

  while (attempt < 50) {
    const existing = await categoryRepository.findCategoryBySlug(
      storeId,
      candidate,
      excludeCategoryId,
    );

    if (!existing) {
      return candidate;
    }

    attempt += 1;
    candidate = `${slug}-${attempt + 1}`;
  }

  throw new ConflictError("Unable to allocate a unique category slug");
}

async function assertValidParent(
  storeId: string,
  parentId: string | null | undefined,
  categoryId?: string,
): Promise<void> {
  if (parentId == null) {
    return;
  }

  const parent = await categoryRepository.findCategoryById(storeId, parentId);
  if (!parent) {
    throw new ValidationError("Parent category not found");
  }

  if (!categoryId) {
    return;
  }

  const descendantIds = new Set(
    await categoryRepository.listDescendantIds(storeId, categoryId),
  );

  if (wouldCreateCategoryCycle(categoryId, parentId, descendantIds)) {
    throw new ValidationError(
      "A category cannot be nested under itself or one of its children",
    );
  }
}

/**
 * Authoritative Category service — Catalog owns categories.
 */
export async function listCategories(
  identity: AuthenticatedIdentity,
  input: unknown,
): Promise<PaginatedResult<CategoryListItem>> {
  assertCategoryPermission(identity.membership.role, PERMISSIONS.CATEGORY_VIEW);

  const filters = parseListCategories(input);
  const storeId = identity.membership.store.id;
  const page = filters.page ?? PAGINATION.DEFAULT_PAGE;
  const pageSize = filters.pageSize ?? PAGINATION.DEFAULT_PAGE_SIZE;
  const skip = (page - 1) * pageSize;

  const where: Prisma.CategoryWhereInput = {
    storeId,
    ...(filters.includeDeleted ? {} : { deletedAt: null }),
    ...(filters.isActive !== undefined ? { isActive: filters.isActive } : {}),
    ...(filters.parentId === "root"
      ? { parentId: null }
      : filters.parentId
        ? { parentId: filters.parentId }
        : {}),
    ...(filters.query
      ? {
          OR: [
            { name: { contains: filters.query, mode: "insensitive" } },
            { description: { contains: filters.query, mode: "insensitive" } },
            { slug: { contains: filters.query, mode: "insensitive" } },
          ],
        }
      : {}),
  };

  const [totalItems, records] = await Promise.all([
    categoryRepository.countCategories(where),
    categoryRepository.findCategories(where, { skip, take: pageSize }),
  ]);

  log.info(
    {
      storeId,
      query: filters.query ?? null,
      totalItems,
      page,
    },
    "Categories listed",
  );

  return {
    items: records.map(toCategoryListItem),
    page,
    pageSize,
    totalItems,
    totalPages: Math.max(1, Math.ceil(totalItems / pageSize)),
  };
}

export async function listCategoryTree(
  identity: AuthenticatedIdentity,
  options?: { query?: string; isActive?: boolean },
): Promise<CategoryTreeNode[]> {
  assertCategoryPermission(identity.membership.role, PERMISSIONS.CATEGORY_VIEW);

  const storeId = identity.membership.store.id;
  const where: Prisma.CategoryWhereInput = {
    storeId,
    deletedAt: null,
    ...(options?.isActive !== undefined ? { isActive: options.isActive } : {}),
    ...(options?.query
      ? {
          OR: [
            { name: { contains: options.query, mode: "insensitive" } },
            { slug: { contains: options.query, mode: "insensitive" } },
          ],
        }
      : {}),
  };

  const records = await categoryRepository.findCategories(where);
  return toCategoryTree(records);
}

export async function getCategoryById(
  identity: AuthenticatedIdentity,
  categoryId: string,
): Promise<Category> {
  assertCategoryPermission(identity.membership.role, PERMISSIONS.CATEGORY_VIEW);
  const id = categoryIdSchema.parse(categoryId);
  const record = await categoryRepository.findCategoryById(
    identity.membership.store.id,
    id,
  );

  if (!record) {
    throw new NotFoundError("Category not found");
  }

  return toCategory(record);
}

export async function createCategory(
  identity: AuthenticatedIdentity,
  input: unknown,
): Promise<Category> {
  assertCategoryPermission(
    identity.membership.role,
    PERMISSIONS.CATEGORY_CREATE,
  );

  const data = parseCreateCategory(input);
  const storeId = identity.membership.store.id;
  const parentId = data.parentId ?? null;

  await assertValidParent(storeId, parentId);

  const baseSlug = data.slug ?? slugifyCategoryName(data.name);
  const slug = await ensureUniqueSlug(storeId, baseSlug);
  const sortOrder =
    data.sortOrder ??
    (await categoryRepository.nextSortOrder(storeId, parentId));

  const record = await categoryRepository.createCategory({
    store: { connect: { id: storeId } },
    name: data.name,
    slug,
    description: data.description ?? null,
    isActive: data.isActive,
    sortOrder,
    ...(parentId
      ? { parent: { connect: { id: parentId } } }
      : {}),
  });

  log.info(
    {
      categoryId: record.id,
      storeId,
      userId: identity.user.id,
      slug: record.slug,
      parentId,
    },
    "Category created",
  );

  return toCategory(record);
}

export async function updateCategory(
  identity: AuthenticatedIdentity,
  categoryId: string,
  input: unknown,
): Promise<Category> {
  assertCategoryPermission(identity.membership.role, PERMISSIONS.CATEGORY_EDIT);

  const id = categoryIdSchema.parse(categoryId);
  const data = parseUpdateCategory(input);
  const storeId = identity.membership.store.id;

  const existing = await categoryRepository.findCategoryById(storeId, id);
  if (!existing) {
    throw new NotFoundError("Category not found");
  }

  if (data.parentId !== undefined) {
    await assertValidParent(storeId, data.parentId, id);
  }

  const nextSlug =
    data.slug !== undefined
      ? await ensureUniqueSlug(storeId, data.slug, id)
      : data.name
        ? await ensureUniqueSlug(storeId, slugifyCategoryName(data.name), id)
        : undefined;

  const record = await categoryRepository.updateCategory(id, {
    ...(data.name !== undefined ? { name: data.name } : {}),
    ...(nextSlug !== undefined ? { slug: nextSlug } : {}),
    ...(data.description !== undefined
      ? { description: data.description }
      : {}),
    ...(data.isActive !== undefined ? { isActive: data.isActive } : {}),
    ...(data.sortOrder !== undefined ? { sortOrder: data.sortOrder } : {}),
    ...(data.parentId !== undefined
      ? data.parentId
        ? { parent: { connect: { id: data.parentId } } }
        : { parent: { disconnect: true } }
      : {}),
  });

  log.info(
    {
      categoryId: id,
      storeId,
      userId: identity.user.id,
    },
    "Category updated",
  );

  return toCategory(record);
}

export async function deleteCategory(
  identity: AuthenticatedIdentity,
  categoryId: string,
): Promise<void> {
  assertCategoryPermission(
    identity.membership.role,
    PERMISSIONS.CATEGORY_DELETE,
  );

  const id = categoryIdSchema.parse(categoryId);
  const storeId = identity.membership.store.id;

  const existing = await categoryRepository.findCategoryById(storeId, id);
  if (!existing) {
    throw new NotFoundError("Category not found");
  }

  const descendantIds = await categoryRepository.listDescendantIds(
    storeId,
    id,
  );
  const treeIds = [id, ...descendantIds];

  const treeRecords = await categoryRepository.findCategories({
    storeId,
    id: { in: treeIds },
    deletedAt: null,
  });

  const slugUpdates = treeRecords.map((record) => ({
    id: record.id,
    slug: softDeletedSlug(record.slug, record.id),
  }));

  // Remove media before soft-delete (entity access requires non-deleted category).
  for (const record of treeRecords) {
    const assets = await listMediaForEntity(identity, {
      entityType: "CATEGORY",
      categoryId: record.id,
    }).catch(() => []);
    for (const asset of assets) {
      await deleteMedia(identity, asset.id).catch(() => undefined);
    }
  }

  await categoryRepository.softDeleteCategoryTree(
    storeId,
    treeIds,
    slugUpdates,
  );

  log.info(
    {
      categoryId: id,
      storeId,
      softDeletedCount: treeIds.length,
      userId: identity.user.id,
    },
    "Category soft-deleted",
  );
}

export async function reorderCategories(
  identity: AuthenticatedIdentity,
  input: unknown,
): Promise<CategoryTreeNode[]> {
  assertCategoryPermission(identity.membership.role, PERMISSIONS.CATEGORY_EDIT);

  const data = parseReorderCategories(input);
  const storeId = identity.membership.store.id;

  const siblings = await categoryRepository.findCategories({
    storeId,
    parentId: data.parentId,
    deletedAt: null,
  });

  const siblingIds = new Set(siblings.map((row) => row.id));
  for (const orderedId of data.orderedIds) {
    if (!siblingIds.has(orderedId)) {
      throw new ValidationError(
        "Reorder list must only include siblings under the same parent",
      );
    }
  }

  if (data.orderedIds.length !== siblings.length) {
    throw new ValidationError(
      "Reorder list must include every sibling category",
    );
  }

  await categoryRepository.updateSortOrders(
    data.orderedIds.map((id, index) => ({ id, sortOrder: index })),
  );

  log.info(
    {
      storeId,
      parentId: data.parentId,
      count: data.orderedIds.length,
      userId: identity.user.id,
    },
    "Categories reordered",
  );

  return listCategoryTree(identity);
}

export async function setCategoryImage(
  identity: AuthenticatedIdentity,
  categoryId: string,
  file: File,
  alt?: string,
): Promise<Category> {
  assertCategoryPermission(identity.membership.role, PERMISSIONS.CATEGORY_EDIT);

  const id = categoryIdSchema.parse(categoryId);
  await uploadMedia(identity, file, {
    entityType: "CATEGORY",
    categoryId: id,
    alt,
  });

  return getCategoryById(identity, id);
}

export async function removeCategoryImage(
  identity: AuthenticatedIdentity,
  categoryId: string,
): Promise<Category> {
  assertCategoryPermission(identity.membership.role, PERMISSIONS.CATEGORY_EDIT);

  const id = categoryIdSchema.parse(categoryId);
  const assets = await listMediaForEntity(identity, {
    entityType: "CATEGORY",
    categoryId: id,
  });

  for (const asset of assets) {
    await deleteMedia(identity, asset.id);
  }

  return getCategoryById(identity, id);
}

export async function setProductCategories(
  identity: AuthenticatedIdentity,
  productId: string,
  input: unknown,
): Promise<string[]> {
  assertProductPermission(identity.membership.role, PERMISSIONS.PRODUCT_EDIT);

  const { categoryIds } = parseSetProductCategories(input);
  const storeId = identity.membership.store.id;

  const product = await getPrisma().product.findFirst({
    where: { id: productId, storeId },
    select: { id: true },
  });

  if (!product) {
    throw new NotFoundError("Product not found");
  }

  const validIds = await categoryRepository.findActiveCategoryIds(
    storeId,
    categoryIds,
  );

  if (validIds.length !== categoryIds.length) {
    throw new ValidationError("One or more categories are invalid");
  }

  await categoryRepository.setProductCategoryLinks(productId, validIds);

  log.info(
    {
      productId,
      storeId,
      categoryCount: validIds.length,
      userId: identity.user.id,
    },
    "Product categories updated",
  );

  return validIds;
}
