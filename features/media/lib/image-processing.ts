import { randomUUID } from "node:crypto";

import sharp from "sharp";

import { mediaConfig } from "@/config/media.config";
import { putObject } from "@/lib/storage";
import { createLogger } from "@/lib/logging";

const log = createLogger("media.processing");

export type ProcessedVariant = {
  kind: "ORIGINAL" | "THUMBNAIL" | "SMALL" | "MEDIUM" | "LARGE";
  storageKey: string;
  url: string;
  width: number;
  height: number;
  byteSize: number;
  mimeType: string;
};

export type ProcessedImage = {
  width: number;
  height: number;
  mimeType: string;
  byteSize: number;
  variants: ProcessedVariant[];
};

function folderForEntity(entityType: "PRODUCT" | "CATEGORY" | "STORE"): string {
  switch (entityType) {
    case "PRODUCT":
      return "products";
    case "CATEGORY":
      return "categories";
    case "STORE":
      return "stores";
    default:
      return "media";
  }
}

/**
 * Optimise an uploaded image and generate responsive variants.
 * Outputs WebP derivatives; ORIGINAL is max-edge constrained.
 */
export async function processAndStoreImage(input: {
  buffer: Buffer;
  entityType: "PRODUCT" | "CATEGORY" | "STORE";
  assetId: string;
}): Promise<ProcessedImage> {
  const base = sharp(input.buffer, { failOn: "none" }).rotate();
  const meta = await base.metadata();
  const sourceWidth = meta.width ?? 0;
  const sourceHeight = meta.height ?? 0;

  const original = await base
    .clone()
    .resize({
      width: mediaConfig.originalMaxEdge,
      height: mediaConfig.originalMaxEdge,
      fit: "inside",
      withoutEnlargement: true,
    })
    .webp({ quality: mediaConfig.quality })
    .toBuffer({ resolveWithObject: true });

  const variants: ProcessedVariant[] = [];
  const folder = folderForEntity(input.entityType);
  const prefix = `${folder}/${input.assetId}`;

  async function storeVariant(
    kind: ProcessedVariant["kind"],
    data: Buffer,
    info: { width?: number; height?: number; size: number },
  ): Promise<void> {
    const storageKey = `${prefix}/${kind.toLowerCase()}-${randomUUID()}.${mediaConfig.outputExtension}`;
    const stored = await putObject({
      storageKey,
      body: data,
      contentType: mediaConfig.outputMimeType,
    });

    variants.push({
      kind,
      storageKey: stored.storageKey,
      url: stored.url,
      width: info.width ?? 0,
      height: info.height ?? 0,
      byteSize: info.size,
      mimeType: mediaConfig.outputMimeType,
    });
  }

  await storeVariant("ORIGINAL", original.data, {
    width: original.info.width,
    height: original.info.height,
    size: original.info.size,
  });

  for (const [kind, spec] of Object.entries(mediaConfig.variants) as Array<
    [Exclude<ProcessedVariant["kind"], "ORIGINAL">, { width: number; quality: number }]
  >) {
    const result = await sharp(input.buffer, { failOn: "none" })
      .rotate()
      .resize({
        width: spec.width,
        fit: "inside",
        withoutEnlargement: true,
      })
      .webp({ quality: spec.quality })
      .toBuffer({ resolveWithObject: true });

    await storeVariant(kind, result.data, {
      width: result.info.width,
      height: result.info.height,
      size: result.info.size,
    });
  }

  log.info(
    {
      assetId: input.assetId,
      variants: variants.length,
      sourceWidth,
      sourceHeight,
    },
    "Image processed and stored",
  );

  return {
    width: original.info.width,
    height: original.info.height,
    mimeType: mediaConfig.outputMimeType,
    byteSize: original.info.size,
    variants,
  };
}
