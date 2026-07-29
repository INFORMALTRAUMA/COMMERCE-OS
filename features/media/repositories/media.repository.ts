import type { Prisma } from "@/generated/prisma/client";

import { getPrisma } from "@/lib/db";

export type MediaAssetRecord = Prisma.MediaAssetGetPayload<{
  include: { variants: true };
}>;

const includeVariants = {
  variants: { orderBy: { kind: "asc" as const } },
} satisfies Prisma.MediaAssetInclude;

export async function findAssetsForEntity(input: {
  storeId: string;
  entityType: "PRODUCT" | "CATEGORY" | "STORE";
  productId?: string | null;
  categoryId?: string | null;
}): Promise<MediaAssetRecord[]> {
  const prisma = getPrisma();
  return prisma.mediaAsset.findMany({
    where: {
      storeId: input.storeId,
      entityType: input.entityType,
      ...(input.productId ? { productId: input.productId } : {}),
      ...(input.categoryId ? { categoryId: input.categoryId } : {}),
    },
    include: includeVariants,
    orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
  });
}

export async function findAssetById(
  storeId: string,
  assetId: string,
): Promise<MediaAssetRecord | null> {
  const prisma = getPrisma();
  return prisma.mediaAsset.findFirst({
    where: { id: assetId, storeId },
    include: includeVariants,
  });
}

export async function createAssetWithVariants(input: {
  storeId: string;
  entityType: "PRODUCT" | "CATEGORY" | "STORE";
  productId?: string | null;
  categoryId?: string | null;
  alt?: string | null;
  originalFilename?: string | null;
  mimeType: string;
  byteSize: number;
  width: number | null;
  height: number | null;
  sortOrder: number;
  isPrimary: boolean;
  variants: Array<{
    kind: "ORIGINAL" | "THUMBNAIL" | "SMALL" | "MEDIUM" | "LARGE";
    storageKey: string;
    url: string;
    width: number | null;
    height: number | null;
    byteSize: number;
    mimeType: string;
  }>;
}): Promise<MediaAssetRecord> {
  const prisma = getPrisma();
  return prisma.mediaAsset.create({
    data: {
      storeId: input.storeId,
      entityType: input.entityType,
      productId: input.productId ?? null,
      categoryId: input.categoryId ?? null,
      alt: input.alt ?? null,
      originalFilename: input.originalFilename ?? null,
      mimeType: input.mimeType,
      byteSize: input.byteSize,
      width: input.width,
      height: input.height,
      sortOrder: input.sortOrder,
      isPrimary: input.isPrimary,
      variants: {
        create: input.variants.map((variant) => ({
          kind: variant.kind,
          storageKey: variant.storageKey,
          url: variant.url,
          width: variant.width,
          height: variant.height,
          byteSize: variant.byteSize,
          mimeType: variant.mimeType,
        })),
      },
    },
    include: includeVariants,
  });
}

export async function updateAsset(
  assetId: string,
  data: Prisma.MediaAssetUpdateInput,
): Promise<MediaAssetRecord> {
  const prisma = getPrisma();
  return prisma.mediaAsset.update({
    where: { id: assetId },
    data,
    include: includeVariants,
  });
}

export async function deleteAsset(assetId: string): Promise<void> {
  const prisma = getPrisma();
  await prisma.mediaAsset.delete({ where: { id: assetId } });
}

export async function updateSortOrders(
  updates: Array<{ id: string; sortOrder: number; isPrimary: boolean }>,
): Promise<void> {
  const prisma = getPrisma();
  await prisma.$transaction(
    updates.map((update) =>
      prisma.mediaAsset.update({
        where: { id: update.id },
        data: {
          sortOrder: update.sortOrder,
          isPrimary: update.isPrimary,
        },
      }),
    ),
  );
}

export async function clearPrimaryForEntity(input: {
  storeId: string;
  entityType: "PRODUCT" | "CATEGORY" | "STORE";
  productId?: string | null;
  categoryId?: string | null;
  excludeId?: string;
}): Promise<void> {
  const prisma = getPrisma();
  await prisma.mediaAsset.updateMany({
    where: {
      storeId: input.storeId,
      entityType: input.entityType,
      ...(input.productId ? { productId: input.productId } : {}),
      ...(input.categoryId ? { categoryId: input.categoryId } : {}),
      ...(input.excludeId ? { NOT: { id: input.excludeId } } : {}),
    },
    data: { isPrimary: false },
  });
}

export async function upsertProductImageLink(input: {
  productId: string;
  mediaAssetId: string;
  url: string;
  storageKey: string;
  alt: string | null;
  sortOrder: number;
  isPrimary: boolean;
}): Promise<void> {
  const prisma = getPrisma();
  await prisma.productImage.upsert({
    where: { mediaAssetId: input.mediaAssetId },
    create: {
      productId: input.productId,
      mediaAssetId: input.mediaAssetId,
      url: input.url,
      storageKey: input.storageKey,
      alt: input.alt,
      sortOrder: input.sortOrder,
      isPrimary: input.isPrimary,
    },
    update: {
      url: input.url,
      storageKey: input.storageKey,
      alt: input.alt,
      sortOrder: input.sortOrder,
      isPrimary: input.isPrimary,
    },
  });
}

export async function deleteProductImageLink(mediaAssetId: string): Promise<void> {
  const prisma = getPrisma();
  await prisma.productImage.deleteMany({ where: { mediaAssetId } });
}

export async function syncProductImageOrders(
  updates: Array<{
    mediaAssetId: string;
    sortOrder: number;
    isPrimary: boolean;
  }>,
): Promise<void> {
  const prisma = getPrisma();
  await prisma.$transaction(
    updates.map((update) =>
      prisma.productImage.updateMany({
        where: { mediaAssetId: update.mediaAssetId },
        data: {
          sortOrder: update.sortOrder,
          isPrimary: update.isPrimary,
        },
      }),
    ),
  );
}
