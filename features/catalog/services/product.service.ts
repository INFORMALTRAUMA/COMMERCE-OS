import type { Prisma, ProductStatus } from "@/generated/prisma/client";

import { PAGINATION, PERMISSIONS } from "@/config/constants";
import { getPrisma } from "@/lib/db";
import { ConflictError, NotFoundError, ValidationError } from "@/lib/errors";
import { createLogger } from "@/lib/logging";

import { slugifyProductName } from "@/features/catalog/lib/product-helpers";
import * as categoryRepository from "@/features/catalog/repositories/category.repository";
import {
  toProduct,
  toProductListItem,
} from "@/features/catalog/services/product-mapper";
import { assertProductPermission } from "@/features/catalog/services/product-permissions";
import type { Product, ProductListItem } from "@/features/catalog/types";
import {
  parseCreateProduct,
  parseListProducts,
  parseUpdateProduct,
  productIdSchema,
} from "@/features/catalog/validation";
import {
  deleteAllMediaForProduct,
  deleteMedia,
  uploadMedia,
} from "@/features/media/services/media.service";
import { ensureInventoryForVariant } from "@/features/inventory/services";
import type { AuthenticatedIdentity } from "@/features/identity/types";
import type { PaginatedResult } from "@/types";


const productInclude = {
  variants: true,
  images: { orderBy: { sortOrder: "asc" as const } },
  categories: {
    where: { category: { deletedAt: null } },
    select: { categoryId: true },
  },
} as const;

async function syncProductCategories(
  storeId: string,
  productId: string,
  categoryIds: string[] | undefined,
): Promise<void> {
  if (categoryIds === undefined) {
    return;
  }

  const validIds = await categoryRepository.findActiveCategoryIds(
    storeId,
    categoryIds,
  );

  if (validIds.length !== categoryIds.length) {
    throw new ValidationError("One or more categories are invalid");
  }

  await categoryRepository.setProductCategoryLinks(productId, validIds);
}

const log = createLogger("catalog.product");

async function ensureUniqueSlug(
  storeId: string,
  slug: string,
  excludeProductId?: string,
): Promise<string> {
  const prisma = getPrisma();
  let candidate = slug || "product";
  let attempt = 0;

  while (attempt < 50) {
    const existing = await prisma.product.findFirst({
      where: {
        storeId,
        slug: candidate,
        ...(excludeProductId ? { NOT: { id: excludeProductId } } : {}),
      },
      select: { id: true },
    });

    if (!existing) {
      return candidate;
    }

    attempt += 1;
    candidate = `${slug}-${attempt + 1}`;
  }

  throw new ConflictError("Unable to allocate a unique product slug");
}

/**
 * Authoritative Product service — Catalog owns products.
 */
export async function listProducts(
  identity: AuthenticatedIdentity,
  input: unknown,
): Promise<PaginatedResult<ProductListItem>> {
  assertProductPermission(identity.membership.role, PERMISSIONS.PRODUCT_VIEW);

  const filters = parseListProducts(input);
  const storeId = identity.membership.store.id;
  const page = filters.page ?? PAGINATION.DEFAULT_PAGE;
  const pageSize = filters.pageSize ?? PAGINATION.DEFAULT_PAGE_SIZE;
  const skip = (page - 1) * pageSize;

  const where: Prisma.ProductWhereInput = {
    storeId,
    ...(filters.status ? { status: filters.status } : {}),
    ...(filters.query
      ? {
          OR: [
            { name: { contains: filters.query, mode: "insensitive" } },
            { description: { contains: filters.query, mode: "insensitive" } },
            { slug: { contains: filters.query, mode: "insensitive" } },
            {
              variants: {
                some: {
                  sku: { contains: filters.query, mode: "insensitive" },
                },
              },
            },
          ],
        }
      : {}),
  };

  const prisma = getPrisma();
  const [totalItems, records] = await Promise.all([
    prisma.product.count({ where }),
    prisma.product.findMany({
      where,
      include: productInclude,
      orderBy: { updatedAt: "desc" },
      skip,
      take: pageSize,
    }),
  ]);

  log.info(
    {
      storeId,
      query: filters.query ?? null,
      totalItems,
      page,
    },
    "Products listed",
  );

  return {
    items: records.map(toProductListItem),
    page,
    pageSize,
    totalItems,
    totalPages: Math.max(1, Math.ceil(totalItems / pageSize)),
  };
}

export async function getProductById(
  identity: AuthenticatedIdentity,
  productId: string,
): Promise<Product> {
  assertProductPermission(identity.membership.role, PERMISSIONS.PRODUCT_VIEW);
  const id = productIdSchema.parse(productId);
  const prisma = getPrisma();

  const record = await prisma.product.findFirst({
    where: {
      id,
      storeId: identity.membership.store.id,
    },
    include: productInclude,
  });

  if (!record) {
    throw new NotFoundError("Product not found");
  }

  return toProduct(record);
}

export async function createProduct(
  identity: AuthenticatedIdentity,
  input: unknown,
): Promise<Product> {
  assertProductPermission(identity.membership.role, PERMISSIONS.PRODUCT_CREATE);

  const data = parseCreateProduct(input);
  const storeId = identity.membership.store.id;
  const baseSlug = data.slug ?? slugifyProductName(data.name);
  const slug = await ensureUniqueSlug(storeId, baseSlug);
  const prisma = getPrisma();

  const record = await prisma.product.create({
    data: {
      storeId,
      name: data.name,
      slug,
      description: data.description ?? null,
      status: data.status as ProductStatus,
      variants: {
        create: {
          name: "Default",
          sku: data.sku ?? null,
          priceAmount: data.priceAmount,
          compareAtAmount: data.compareAtAmount ?? null,
          isDefault: true,
        },
      },
    },
    include: productInclude,
  });

  await syncProductCategories(storeId, record.id, data.categoryIds);

  const defaultVariant =
    record.variants.find((variant) => variant.isDefault) ?? record.variants[0];
  if (defaultVariant) {
    await ensureInventoryForVariant(storeId, defaultVariant.id);
  }

  const withCategories = await prisma.product.findFirstOrThrow({
    where: { id: record.id },
    include: productInclude,
  });

  log.info(
    {
      productId: record.id,
      storeId,
      userId: identity.user.id,
      slug: record.slug,
    },
    "Product created",
  );

  return toProduct(withCategories);
}

export async function updateProduct(
  identity: AuthenticatedIdentity,
  productId: string,
  input: unknown,
): Promise<Product> {
  assertProductPermission(identity.membership.role, PERMISSIONS.PRODUCT_EDIT);

  const id = productIdSchema.parse(productId);
  const data = parseUpdateProduct(input);
  const storeId = identity.membership.store.id;
  const prisma = getPrisma();

  const existing = await prisma.product.findFirst({
    where: { id, storeId },
    include: { variants: true },
  });

  if (!existing) {
    throw new NotFoundError("Product not found");
  }

  const nextSlug =
    data.slug !== undefined
      ? await ensureUniqueSlug(storeId, data.slug, id)
      : data.name
        ? await ensureUniqueSlug(storeId, slugifyProductName(data.name), id)
        : undefined;

  const defaultVariant =
    existing.variants.find((variant) => variant.isDefault) ??
    existing.variants[0];

  await prisma.$transaction(async (tx) => {
    await tx.product.update({
      where: { id },
      data: {
        ...(data.name !== undefined ? { name: data.name } : {}),
        ...(nextSlug !== undefined ? { slug: nextSlug } : {}),
        ...(data.description !== undefined
          ? { description: data.description }
          : {}),
        ...(data.status !== undefined
          ? { status: data.status as ProductStatus }
          : {}),
      },
    });

    if (
      defaultVariant &&
      (data.priceAmount !== undefined ||
        data.compareAtAmount !== undefined ||
        data.sku !== undefined)
    ) {
      await tx.productVariant.update({
        where: { id: defaultVariant.id },
        data: {
          ...(data.priceAmount !== undefined
            ? { priceAmount: data.priceAmount }
            : {}),
          ...(data.compareAtAmount !== undefined
            ? { compareAtAmount: data.compareAtAmount }
            : {}),
          ...(data.sku !== undefined ? { sku: data.sku } : {}),
        },
      });
    }
  });

  await syncProductCategories(storeId, id, data.categoryIds);

  const withCategories = await prisma.product.findFirstOrThrow({
    where: { id },
    include: productInclude,
  });

  log.info(
    {
      productId: id,
      storeId,
      userId: identity.user.id,
    },
    "Product updated",
  );

  return toProduct(withCategories);
}

export async function deleteProduct(
  identity: AuthenticatedIdentity,
  productId: string,
): Promise<void> {
  assertProductPermission(identity.membership.role, PERMISSIONS.PRODUCT_DELETE);

  const id = productIdSchema.parse(productId);
  const storeId = identity.membership.store.id;
  const prisma = getPrisma();

  const existing = await prisma.product.findFirst({
    where: { id, storeId },
    select: { id: true },
  });

  if (!existing) {
    throw new NotFoundError("Product not found");
  }

  await deleteAllMediaForProduct(storeId, id);
  await prisma.product.delete({ where: { id } });

  log.info(
    {
      productId: id,
      storeId,
      userId: identity.user.id,
    },
    "Product deleted",
  );
}

export async function addProductImage(
  identity: AuthenticatedIdentity,
  productId: string,
  file: File,
  alt?: string,
): Promise<Product> {
  assertProductPermission(identity.membership.role, PERMISSIONS.PRODUCT_EDIT);

  const id = productIdSchema.parse(productId);
  await uploadMedia(identity, file, {
    entityType: "PRODUCT",
    productId: id,
    alt,
  });

  return getProductById(identity, id);
}

export async function removeProductImage(
  identity: AuthenticatedIdentity,
  productId: string,
  imageId: string,
): Promise<Product> {
  assertProductPermission(identity.membership.role, PERMISSIONS.PRODUCT_EDIT);

  const id = productIdSchema.parse(productId);
  const storeId = identity.membership.store.id;
  const prisma = getPrisma();

  const image = await prisma.productImage.findFirst({
    where: {
      id: imageId,
      product: { id, storeId },
    },
  });

  if (!image) {
    throw new NotFoundError("Product image not found");
  }

  await deleteMedia(identity, image.mediaAssetId);
  return getProductById(identity, id);
}
