"use client";

import { MediaUploader } from "@/features/media/components/media-uploader";
import type { MediaAsset } from "@/features/media/types";

type CategoryImageManagerProps = {
  categoryId: string;
  assets: MediaAsset[];
};

/**
 * Category image — single asset via Media Management.
 */
export function CategoryImageManager({
  categoryId,
  assets,
}: CategoryImageManagerProps) {
  return (
    <MediaUploader
      entityType="CATEGORY"
      categoryId={categoryId}
      assets={assets}
      maxFiles={1}
      title="Category image"
    />
  );
}
