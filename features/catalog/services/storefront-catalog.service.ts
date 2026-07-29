import "server-only";

import type { Prisma } from "@/generated/prisma/client";

import { PAGINATION } from "@/config/constants";
import {
  toCategoryListItem,
  toCategoryTree,
} from "@/features/catalog/services/category-mapper";
import {
  toProduct,
  toProductListItem,
} from "@/features/catalog/services/product-mapper";
import type {
  Category,
  CategoryListItem,
  CategoryTreeNode,
  Product,
  ProductBreadcrumb,
  ProductListItem,
  ProductSpecification,
  PublicProductDetail,
} from "@/features/catalog/types";
import { parseListPublicProducts } from "@/features/catalog/validation/storefront-product";
import { ensureDeploymentStore } from "@/features/identity/services/store.service";
import { getPrisma } from "@/lib/db";
import { NotFoundError } from "@/lib/errors";
import { createLogger } from "@/lib/logging";
import type { PaginatedResult } from "@/types";

const log = createLogger("catalog.storefront");

const publicProductInclude = {
  variants: true,
  images: { orderBy: { sortOrder: "asc" as const } },
  categories: {
    where: { category: { deletedAt: null, isActive: true } },
    select: { categoryId: true },
  },
} as const;

/**
 * Public Product module APIs for the storefront.
 * ACTIVE products only — no admin identity required.
 */

export async function listPublicProducts(
  input: unknown,
): Promise<PaginatedResult<ProductListItem>> {
  const filters = parseListPublicProducts(input);
  const store = await ensureDeploymentStore();
  const page = filters.page ?? PAGINATION.DEFAULT_PAGE;
  const pageSize = filters.pageSize ?? 12;
  const skip = (page - 1) * pageSize;
  const prisma = getPrisma();

  let categoryId: string | undefined;
  if (filters.categorySlug) {
    const category = await prisma.category.findFirst({
      where: {
        storeId: store.id,
        slug: filters.categorySlug,
        deletedAt: null,
        isActive: true,
      },
      select: { id: true },
    });
    if (!category) {
      return {
        items: [],
        page,
        pageSize,
        totalItems: 0,
        totalPages: 1,
      };
    }
    categoryId = category.id;
  }

  const where: Prisma.ProductWhereInput = {
    storeId: store.id,
    status: "ACTIVE",
    ...(categoryId
      ? {
          categories: {
            some: { categoryId },
          },
        }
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
    ...(filters.minPrice !== undefined || filters.maxPrice !== undefined
      ? {
          variants: {
            some: {
              isDefault: true,
              priceAmount: {
                ...(filters.minPrice !== undefined
                  ? { gte: filters.minPrice }
                  : {}),
                ...(filters.maxPrice !== undefined
                  ? { lte: filters.maxPrice }
                  : {}),
              },
            },
          },
        }
      : {}),
  };

  // Price sort requires a stable approach: fetch then sort in memory for page
  // when sorting by price, OR use raw order. Prefer DB order for newest/name.
  const orderBy: Prisma.ProductOrderByWithRelationInput[] =
    filters.sort === "name_asc"
      ? [{ name: "asc" }]
      : filters.sort === "newest"
        ? [{ updatedAt: "desc" }]
        : [{ updatedAt: "desc" }];

  if (filters.sort === "price_asc" || filters.sort === "price_desc") {
    const all = await prisma.product.findMany({
      where,
      include: publicProductInclude,
    });

    const direction = filters.sort === "price_asc" ? 1 : -1;
    all.sort((a, b) => {
      const priceA =
        a.variants.find((v) => v.isDefault)?.priceAmount ??
        a.variants[0]?.priceAmount ??
        0;
      const priceB =
        b.variants.find((v) => v.isDefault)?.priceAmount ??
        b.variants[0]?.priceAmount ??
        0;
      return (priceA - priceB) * direction;
    });

    const totalItems = all.length;
    const pageItems = all.slice(skip, skip + pageSize);

    log.info(
      { storeId: store.id, totalItems, page, sort: filters.sort },
      "Public products listed",
    );

    return {
      items: pageItems.map(toProductListItem),
      page,
      pageSize,
      totalItems,
      totalPages: Math.max(1, Math.ceil(totalItems / pageSize)),
    };
  }

  const [totalItems, records] = await Promise.all([
    prisma.product.count({ where }),
    prisma.product.findMany({
      where,
      include: publicProductInclude,
      orderBy,
      skip,
      take: pageSize,
    }),
  ]);

  log.info(
    { storeId: store.id, totalItems, page, sort: filters.sort },
    "Public products listed",
  );

  return {
    items: records.map(toProductListItem),
    page,
    pageSize,
    totalItems,
    totalPages: Math.max(1, Math.ceil(totalItems / pageSize)),
  };
}

export async function getPublicProductBySlug(slug: string): Promise<Product> {
  const store = await ensureDeploymentStore();
  const prisma = getPrisma();

  const record = await prisma.product.findFirst({
    where: {
      storeId: store.id,
      slug,
      status: "ACTIVE",
    },
    include: publicProductInclude,
  });

  if (!record) {
    throw new NotFoundError("Product not found");
  }

  return toProduct(record);
}

export async function getPublicProductDetail(
  slug: string,
): Promise<PublicProductDetail> {
  const product = await getPublicProductBySlug(slug);
  const store = await ensureDeploymentStore();
  const prisma = getPrisma();

  const categoryRecords =
    product.categoryIds.length === 0
      ? []
      : await prisma.category.findMany({
          where: {
            storeId: store.id,
            id: { in: product.categoryIds },
            deletedAt: null,
            isActive: true,
          },
          select: { id: true, name: true, slug: true, parentId: true },
          orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
        });

  const breadcrumbs: ProductBreadcrumb[] = categoryRecords.map((category) => ({
    id: category.id,
    name: category.name,
    slug: category.slug,
  }));

  const relatedWhere: Prisma.ProductWhereInput = {
    storeId: store.id,
    status: "ACTIVE",
    NOT: { id: product.id },
    ...(product.categoryIds.length > 0
      ? {
          categories: {
            some: { categoryId: { in: product.categoryIds } },
          },
        }
      : {}),
  };

  const relatedRecords = await prisma.product.findMany({
    where: relatedWhere,
    include: publicProductInclude,
    orderBy: { updatedAt: "desc" },
    take: 16,
  });

  const defaultVariant =
    product.variants.find((variant) => variant.isDefault) ??
    product.variants[0];

  const specifications: ProductSpecification[] = [
    ...(defaultVariant?.sku
      ? [{ label: "SKU", value: defaultVariant.sku }]
      : []),
    {
      label: "Options",
      value: `${product.variants.length} variant${product.variants.length === 1 ? "" : "s"}`,
    },
    ...(categoryRecords.length > 0
      ? [
          {
            label: "Categories",
            value: categoryRecords.map((category) => category.name).join(", "),
          },
        ]
      : []),
    {
      label: "Status",
      value: product.status === "ACTIVE" ? "Available to purchase" : product.status,
    },
  ];

  log.info(
    {
      productId: product.id,
      relatedCount: relatedRecords.length,
      breadcrumbCount: breadcrumbs.length,
    },
    "Public product detail loaded",
  );

  return {
    product,
    breadcrumbs,
    related: relatedRecords.map(toProductListItem),
    specifications,
  };
}

export async function listPublicCategories(): Promise<CategoryListItem[]> {
  const store = await ensureDeploymentStore();
  const prisma = getPrisma();

  const records = await prisma.category.findMany({
    where: {
      storeId: store.id,
      deletedAt: null,
      isActive: true,
    },
    include: {
      _count: {
        select: {
          products: true,
          children: { where: { deletedAt: null, isActive: true } },
        },
      },
    },
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
  });

  return records.map(toCategoryListItem);
}

/**
 * Resolve curated product IDs for homepage / marketing (ACTIVE only, preserve order).
 */
export async function getPublicProductsByIds(
  productIds: string[],
): Promise<ProductListItem[]> {
  if (productIds.length === 0) {
    return [];
  }
  const store = await ensureDeploymentStore();
  const prisma = getPrisma();
  const records = await prisma.product.findMany({
    where: {
      storeId: store.id,
      status: "ACTIVE",
      id: { in: productIds },
    },
    include: publicProductInclude,
  });
  const byId = new Map(records.map((record) => [record.id, record]));
  return productIds
    .map((id) => byId.get(id))
    .filter((record): record is NonNullable<typeof record> => Boolean(record))
    .map(toProductListItem);
}

/**
 * Resolve curated category IDs for homepage (active only, preserve order).
 */
export async function getPublicCategoriesByIds(
  categoryIds: string[],
): Promise<CategoryListItem[]> {
  if (categoryIds.length === 0) {
    return [];
  }
  const store = await ensureDeploymentStore();
  const prisma = getPrisma();
  const records = await prisma.category.findMany({
    where: {
      storeId: store.id,
      deletedAt: null,
      isActive: true,
      id: { in: categoryIds },
    },
    include: {
      _count: {
        select: {
          products: true,
          children: { where: { deletedAt: null, isActive: true } },
        },
      },
    },
  });
  const byId = new Map(records.map((record) => [record.id, record]));
  return categoryIds
    .map((id) => byId.get(id))
    .filter((record): record is NonNullable<typeof record> => Boolean(record))
    .map(toCategoryListItem);
}

export async function listPublicCategoryTree(): Promise<CategoryTreeNode[]> {
  const store = await ensureDeploymentStore();
  const prisma = getPrisma();

  const records = await prisma.category.findMany({
    where: {
      storeId: store.id,
      deletedAt: null,
      isActive: true,
    },
    include: {
      _count: {
        select: {
          products: true,
          children: { where: { deletedAt: null, isActive: true } },
        },
      },
    },
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
  });

  return toCategoryTree(records);
}

export async function getPublicCategoryBySlug(slug: string): Promise<Category> {
  const store = await ensureDeploymentStore();
  const prisma = getPrisma();

  const record = await prisma.category.findFirst({
    where: {
      storeId: store.id,
      slug,
      deletedAt: null,
      isActive: true,
    },
    include: {
      _count: {
        select: {
          products: true,
          children: { where: { deletedAt: null, isActive: true } },
        },
      },
    },
  });

  if (!record) {
    throw new NotFoundError("Category not found");
  }

  return {
    id: record.id,
    storeId: record.storeId,
    parentId: record.parentId,
    name: record.name,
    slug: record.slug,
    description: record.description,
    isActive: record.isActive,
    sortOrder: record.sortOrder,
    imageUrl: record.imageUrl,
    imageStorageKey: record.imageStorageKey,
    imageAlt: record.imageAlt,
    deletedAt: record.deletedAt,
    createdAt: record.createdAt,
    updatedAt: record.updatedAt,
    productCount: record._count.products,
    childrenCount: record._count.children,
  };
}
