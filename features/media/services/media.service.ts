import { randomUUID } from "node:crypto";

import { processAndStoreImage } from "@/features/media/lib/image-processing";
import {
  fileToBuffer,
  validateImageUpload,
  validateImageUploads,
} from "@/features/media/lib/upload-validation";
import * as mediaRepository from "@/features/media/repositories/media.repository";
import {
  toMediaAsset,
} from "@/features/media/services/media-mapper";
import { assertMediaPermission } from "@/features/media/services/media-permissions";
import type { MediaAsset } from "@/features/media/types";
import {
  mediaAssetIdSchema,
  parseReorderMedia,
  parseUpdateMedia,
  parseUploadMedia,
} from "@/features/media/validation";
import type { AuthenticatedIdentity } from "@/features/identity/types";
import { PERMISSIONS } from "@/config/constants";
import { getPrisma } from "@/lib/db";
import { NotFoundError, ValidationError } from "@/lib/errors";
import { createLogger } from "@/lib/logging";
import { deleteObject } from "@/lib/storage";

const log = createLogger("media.service");

async function assertEntityAccess(
  identity: AuthenticatedIdentity,
  input: {
    entityType: "PRODUCT" | "CATEGORY" | "STORE";
    productId?: string;
    categoryId?: string;
  },
): Promise<void> {
  const storeId = identity.membership.store.id;
  const prisma = getPrisma();

  if (input.entityType === "PRODUCT") {
    if (!input.productId) {
      throw new ValidationError("productId is required for product media");
    }
    const product = await prisma.product.findFirst({
      where: { id: input.productId, storeId },
      select: { id: true, name: true },
    });
    if (!product) {
      throw new NotFoundError("Product not found");
    }
    return;
  }

  if (input.entityType === "CATEGORY") {
    if (!input.categoryId) {
      throw new ValidationError("categoryId is required for category media");
    }
    const category = await prisma.category.findFirst({
      where: { id: input.categoryId, storeId, deletedAt: null },
      select: { id: true },
    });
    if (!category) {
      throw new NotFoundError("Category not found");
    }
  }
}

function displayUrl(asset: mediaRepository.MediaAssetRecord): {
  url: string;
  storageKey: string;
} {
  const medium = asset.variants.find((v) => v.kind === "MEDIUM");
  const original = asset.variants.find((v) => v.kind === "ORIGINAL");
  const fallback = asset.variants[0];
  const chosen = medium ?? original ?? fallback;
  return {
    url: chosen?.url ?? "",
    storageKey: chosen?.storageKey ?? "",
  };
}

async function syncProductImage(
  asset: mediaRepository.MediaAssetRecord,
): Promise<void> {
  if (asset.entityType !== "PRODUCT" || !asset.productId) {
    return;
  }

  const display = displayUrl(asset);
  await mediaRepository.upsertProductImageLink({
    productId: asset.productId,
    mediaAssetId: asset.id,
    url: display.url,
    storageKey: display.storageKey,
    alt: asset.alt,
    sortOrder: asset.sortOrder,
    isPrimary: asset.isPrimary,
  });
}

async function syncCategoryImage(
  storeId: string,
  categoryId: string,
): Promise<void> {
  const assets = await mediaRepository.findAssetsForEntity({
    storeId,
    entityType: "CATEGORY",
    categoryId,
  });
  const primary = assets.find((asset) => asset.isPrimary) ?? assets[0];
  const prisma = getPrisma();

  if (!primary) {
    await prisma.category.update({
      where: { id: categoryId },
      data: {
        imageUrl: null,
        imageStorageKey: null,
        imageAlt: null,
      },
    });
    return;
  }

  const display = displayUrl(primary);
  await prisma.category.update({
    where: { id: categoryId },
    data: {
      imageUrl: display.url,
      imageStorageKey: display.storageKey,
      imageAlt: primary.alt,
    },
  });
}

async function deleteStoredVariants(
  asset: mediaRepository.MediaAssetRecord,
): Promise<void> {
  await Promise.all(
    asset.variants.map((variant) => deleteObject(variant.storageKey)),
  );
}

/**
 * Authoritative Media service — owns uploads, variants, ordering.
 */
export async function listMediaForEntity(
  identity: AuthenticatedIdentity,
  input: unknown,
): Promise<MediaAsset[]> {
  assertMediaPermission(identity.membership.role, PERMISSIONS.MEDIA_VIEW);
  const data = parseUploadMedia(input);
  await assertEntityAccess(identity, data);

  const records = await mediaRepository.findAssetsForEntity({
    storeId: identity.membership.store.id,
    entityType: data.entityType,
    productId: data.productId,
    categoryId: data.categoryId,
  });

  return records.map(toMediaAsset);
}

export async function uploadMedia(
  identity: AuthenticatedIdentity,
  file: File,
  input: unknown,
): Promise<MediaAsset> {
  assertMediaPermission(identity.membership.role, PERMISSIONS.MEDIA_UPLOAD);
  validateImageUpload(file);
  const data = parseUploadMedia(input);
  await assertEntityAccess(identity, data);

  const storeId = identity.membership.store.id;
  const existing = await mediaRepository.findAssetsForEntity({
    storeId,
    entityType: data.entityType,
    productId: data.productId,
    categoryId: data.categoryId,
  });

  // Categories keep a single image — replace existing.
  if (data.entityType === "CATEGORY" && existing[0]) {
    return replaceMedia(identity, existing[0].id, file, data.alt);
  }

  const assetKey = randomUUID();
  const buffer = await fileToBuffer(file);
  const processed = await processAndStoreImage({
    buffer,
    entityType: data.entityType,
    assetId: assetKey,
  });

  const isPrimary = existing.length === 0;
  const alt =
    data.alt?.trim() ||
    file.name.replace(/\.[^.]+$/, "") ||
    "Image";

  const record = await mediaRepository.createAssetWithVariants({
    storeId,
    entityType: data.entityType,
    productId: data.productId,
    categoryId: data.categoryId,
    alt,
    originalFilename: file.name,
    mimeType: processed.mimeType,
    byteSize: processed.byteSize,
    width: processed.width,
    height: processed.height,
    sortOrder: existing.length,
    isPrimary,
    variants: processed.variants,
  });

  await syncProductImage(record);
  if (data.entityType === "CATEGORY" && data.categoryId) {
    await syncCategoryImage(storeId, data.categoryId);
  }

  log.info(
    {
      assetId: record.id,
      storeId,
      entityType: data.entityType,
      userId: identity.user.id,
      variants: record.variants.length,
    },
    "Media uploaded",
  );

  return toMediaAsset(record);
}

export async function uploadManyMedia(
  identity: AuthenticatedIdentity,
  files: File[],
  input: unknown,
): Promise<MediaAsset[]> {
  assertMediaPermission(identity.membership.role, PERMISSIONS.MEDIA_UPLOAD);
  validateImageUploads(files);
  const data = parseUploadMedia(input);

  if (data.entityType === "CATEGORY" && files.length > 1) {
    throw new ValidationError("Categories support a single image");
  }

  const results: MediaAsset[] = [];
  for (const file of files) {
    results.push(await uploadMedia(identity, file, data));
  }
  return results;
}

export async function replaceMedia(
  identity: AuthenticatedIdentity,
  assetId: string,
  file: File,
  alt?: string,
): Promise<MediaAsset> {
  assertMediaPermission(identity.membership.role, PERMISSIONS.MEDIA_EDIT);
  validateImageUpload(file);
  const id = mediaAssetIdSchema.parse(assetId);
  const storeId = identity.membership.store.id;

  const existing = await mediaRepository.findAssetById(storeId, id);
  if (!existing) {
    throw new NotFoundError("Media asset not found");
  }

  const buffer = await fileToBuffer(file);
  const processed = await processAndStoreImage({
    buffer,
    entityType: existing.entityType,
    assetId: existing.id,
  });

  await deleteStoredVariants(existing);

  const prisma = getPrisma();
  await prisma.mediaVariant.deleteMany({ where: { assetId: id } });

  const record = await mediaRepository.updateAsset(id, {
    alt: alt?.trim() || existing.alt,
    originalFilename: file.name,
    mimeType: processed.mimeType,
    byteSize: processed.byteSize,
    width: processed.width,
    height: processed.height,
    variants: {
      create: processed.variants.map((variant) => ({
        kind: variant.kind,
        storageKey: variant.storageKey,
        url: variant.url,
        width: variant.width,
        height: variant.height,
        byteSize: variant.byteSize,
        mimeType: variant.mimeType,
      })),
    },
  });

  await syncProductImage(record);
  if (record.entityType === "CATEGORY" && record.categoryId) {
    await syncCategoryImage(storeId, record.categoryId);
  }

  log.info(
    {
      assetId: id,
      storeId,
      userId: identity.user.id,
    },
    "Media replaced",
  );

  return toMediaAsset(record);
}

export async function updateMedia(
  identity: AuthenticatedIdentity,
  assetId: string,
  input: unknown,
): Promise<MediaAsset> {
  assertMediaPermission(identity.membership.role, PERMISSIONS.MEDIA_EDIT);
  const id = mediaAssetIdSchema.parse(assetId);
  const data = parseUpdateMedia(input);
  const storeId = identity.membership.store.id;

  const existing = await mediaRepository.findAssetById(storeId, id);
  if (!existing) {
    throw new NotFoundError("Media asset not found");
  }

  if (data.isPrimary) {
    await mediaRepository.clearPrimaryForEntity({
      storeId,
      entityType: existing.entityType,
      productId: existing.productId,
      categoryId: existing.categoryId,
      excludeId: id,
    });
  }

  const record = await mediaRepository.updateAsset(id, {
    ...(data.alt !== undefined ? { alt: data.alt } : {}),
    ...(data.isPrimary !== undefined ? { isPrimary: data.isPrimary } : {}),
  });

  await syncProductImage(record);
  if (record.entityType === "CATEGORY" && record.categoryId) {
    await syncCategoryImage(storeId, record.categoryId);
  }

  return toMediaAsset(record);
}

export async function deleteMedia(
  identity: AuthenticatedIdentity,
  assetId: string,
): Promise<void> {
  assertMediaPermission(identity.membership.role, PERMISSIONS.MEDIA_DELETE);
  const id = mediaAssetIdSchema.parse(assetId);
  const storeId = identity.membership.store.id;

  const existing = await mediaRepository.findAssetById(storeId, id);
  if (!existing) {
    throw new NotFoundError("Media asset not found");
  }

  await mediaRepository.deleteProductImageLink(id);
  await mediaRepository.deleteAsset(id);
  await deleteStoredVariants(existing);

  if (existing.isPrimary && existing.entityType === "PRODUCT" && existing.productId) {
    const remaining = await mediaRepository.findAssetsForEntity({
      storeId,
      entityType: "PRODUCT",
      productId: existing.productId,
    });
    if (remaining[0]) {
      await mediaRepository.updateAsset(remaining[0].id, { isPrimary: true });
      await syncProductImage(
        (await mediaRepository.findAssetById(storeId, remaining[0].id))!,
      );
    }
  }

  if (existing.entityType === "CATEGORY" && existing.categoryId) {
    await syncCategoryImage(storeId, existing.categoryId);
  }

  log.info(
    {
      assetId: id,
      storeId,
      userId: identity.user.id,
    },
    "Media deleted",
  );
}

export async function reorderMedia(
  identity: AuthenticatedIdentity,
  input: unknown,
): Promise<MediaAsset[]> {
  assertMediaPermission(identity.membership.role, PERMISSIONS.MEDIA_EDIT);
  const data = parseReorderMedia(input);
  await assertEntityAccess(identity, data);

  const storeId = identity.membership.store.id;
  const existing = await mediaRepository.findAssetsForEntity({
    storeId,
    entityType: data.entityType,
    productId: data.productId,
    categoryId: data.categoryId,
  });

  const existingIds = new Set(existing.map((asset) => asset.id));
  for (const orderedId of data.orderedIds) {
    if (!existingIds.has(orderedId)) {
      throw new ValidationError("Reorder list includes unknown media assets");
    }
  }

  if (data.orderedIds.length !== existing.length) {
    throw new ValidationError("Reorder list must include every media asset");
  }

  await mediaRepository.updateSortOrders(
    data.orderedIds.map((id, index) => ({
      id,
      sortOrder: index,
      isPrimary: index === 0,
    })),
  );

  await mediaRepository.syncProductImageOrders(
    data.orderedIds.map((id, index) => ({
      mediaAssetId: id,
      sortOrder: index,
      isPrimary: index === 0,
    })),
  );

  if (data.entityType === "CATEGORY" && data.categoryId) {
    await syncCategoryImage(storeId, data.categoryId);
  }

  log.info(
    {
      storeId,
      entityType: data.entityType,
      count: data.orderedIds.length,
      userId: identity.user.id,
    },
    "Media reordered",
  );

  return listMediaForEntity(identity, data);
}

export async function deleteAllMediaForProduct(
  storeId: string,
  productId: string,
): Promise<void> {
  const assets = await mediaRepository.findAssetsForEntity({
    storeId,
    entityType: "PRODUCT",
    productId,
  });

  for (const asset of assets) {
    await deleteStoredVariants(asset);
  }

  const prisma = getPrisma();
  await prisma.mediaAsset.deleteMany({
    where: { storeId, productId, entityType: "PRODUCT" },
  });
}
