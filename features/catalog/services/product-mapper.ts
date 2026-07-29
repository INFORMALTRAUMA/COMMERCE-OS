import type {
  Product as PrismaProduct,
  ProductImage as PrismaProductImage,
  ProductVariant as PrismaProductVariant,
  ProductStatus,
} from "@/generated/prisma/client";

import type {
  Product,
  ProductImage,
  ProductListItem,
  ProductVariant,
} from "@/features/catalog/types";

type ProductRecord = PrismaProduct & {
  variants: PrismaProductVariant[];
  images: PrismaProductImage[];
  categories?: Array<{ categoryId: string }>;
};

export function toProduct(record: ProductRecord): Product {
  return {
    id: record.id,
    storeId: record.storeId,
    name: record.name,
    slug: record.slug,
    description: record.description,
    status: record.status,
    createdAt: record.createdAt,
    updatedAt: record.updatedAt,
    variants: record.variants.map(toProductVariant),
    images: record.images.map(toProductImage),
    categoryIds: (record.categories ?? []).map((row) => row.categoryId),
  };
}

export function toProductVariant(record: PrismaProductVariant): ProductVariant {
  return {
    id: record.id,
    name: record.name,
    sku: record.sku,
    priceAmount: record.priceAmount,
    compareAtAmount: record.compareAtAmount,
    isDefault: record.isDefault,
  };
}

export function toProductImage(record: PrismaProductImage): ProductImage {
  return {
    id: record.id,
    mediaAssetId: record.mediaAssetId,
    url: record.url,
    storageKey: record.storageKey,
    alt: record.alt,
    sortOrder: record.sortOrder,
    isPrimary: record.isPrimary,
  };
}

export function toProductListItem(record: ProductRecord): ProductListItem {
  const defaultVariant =
    record.variants.find((variant) => variant.isDefault) ?? record.variants[0];
  const primaryImage =
    record.images.find((image) => image.isPrimary) ?? record.images[0];
  const secondaryImage =
    record.images.find((image) => image.id !== primaryImage?.id) ?? null;

  return {
    id: record.id,
    name: record.name,
    slug: record.slug,
    status: record.status as ProductStatus,
    priceAmount: defaultVariant?.priceAmount ?? 0,
    compareAtAmount: defaultVariant?.compareAtAmount ?? null,
    defaultVariantId: defaultVariant?.id ?? null,
    primaryImageUrl: primaryImage?.url ?? null,
    secondaryImageUrl: secondaryImage?.url ?? null,
    updatedAt: record.updatedAt,
  };
}
