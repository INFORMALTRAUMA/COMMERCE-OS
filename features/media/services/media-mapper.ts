import type { MediaAssetRecord } from "@/features/media/repositories/media.repository";
import type {
  MediaAsset,
  MediaSrcSet,
  MediaVariant,
  MediaVariantKind,
} from "@/features/media/types";

function pickVariant(
  record: MediaAssetRecord,
  kind: MediaVariantKind,
): MediaAssetRecord["variants"][number] | undefined {
  return record.variants.find((variant) => variant.kind === kind);
}

export function toMediaVariant(
  record: MediaAssetRecord["variants"][number],
): MediaVariant {
  return {
    id: record.id,
    kind: record.kind,
    url: record.url,
    storageKey: record.storageKey,
    width: record.width,
    height: record.height,
    byteSize: record.byteSize,
    mimeType: record.mimeType,
  };
}

export function toMediaAsset(record: MediaAssetRecord): MediaAsset {
  const original = pickVariant(record, "ORIGINAL");
  const thumbnail = pickVariant(record, "THUMBNAIL");
  const medium = pickVariant(record, "MEDIUM");

  const url =
    medium?.url ?? original?.url ?? record.variants[0]?.url ?? "";
  const thumbnailUrl = thumbnail?.url ?? url;

  return {
    id: record.id,
    storeId: record.storeId,
    entityType: record.entityType,
    productId: record.productId,
    categoryId: record.categoryId,
    alt: record.alt,
    originalFilename: record.originalFilename,
    mimeType: record.mimeType,
    byteSize: record.byteSize,
    width: record.width,
    height: record.height,
    sortOrder: record.sortOrder,
    isPrimary: record.isPrimary,
    createdAt: record.createdAt,
    updatedAt: record.updatedAt,
    variants: record.variants.map(toMediaVariant),
    url,
    thumbnailUrl,
  };
}

export function toMediaSrcSet(asset: MediaAsset): MediaSrcSet {
  const byKind = new Map(asset.variants.map((v) => [v.kind, v.url]));
  return {
    thumbnail: byKind.get("THUMBNAIL") ?? asset.url,
    small: byKind.get("SMALL") ?? asset.url,
    medium: byKind.get("MEDIUM") ?? asset.url,
    large: byKind.get("LARGE") ?? asset.url,
    original: byKind.get("ORIGINAL") ?? asset.url,
  };
}
