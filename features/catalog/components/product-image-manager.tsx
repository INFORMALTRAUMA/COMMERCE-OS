"use client";

import { MediaUploader } from "@/features/media/components/media-uploader";
import type { MediaAsset } from "@/features/media/types";

type ProductImageManagerProps = {
  productId: string;
  assets: MediaAsset[];
};

/**
 * Product images — delegates to Media Management module.
 */
export function ProductImageManager({
  productId,
  assets,
}: ProductImageManagerProps) {
  return (
    <MediaUploader
      entityType="PRODUCT"
      productId={productId}
      assets={assets}
      title="Product images"
    />
  );
}
