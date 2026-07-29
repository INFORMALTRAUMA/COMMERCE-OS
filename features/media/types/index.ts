export type MediaEntityType = "PRODUCT" | "CATEGORY" | "STORE";

export type MediaVariantKind =
  | "ORIGINAL"
  | "THUMBNAIL"
  | "SMALL"
  | "MEDIUM"
  | "LARGE";

export type MediaVariant = {
  id: string;
  kind: MediaVariantKind;
  url: string;
  storageKey: string;
  width: number | null;
  height: number | null;
  byteSize: number;
  mimeType: string;
};

export type MediaAsset = {
  id: string;
  storeId: string;
  entityType: MediaEntityType;
  productId: string | null;
  categoryId: string | null;
  alt: string | null;
  originalFilename: string | null;
  mimeType: string;
  byteSize: number;
  width: number | null;
  height: number | null;
  sortOrder: number;
  isPrimary: boolean;
  createdAt: Date;
  updatedAt: Date;
  variants: MediaVariant[];
  /** Convenience URLs for UI */
  url: string;
  thumbnailUrl: string;
};

export type MediaSrcSet = {
  thumbnail: string;
  small: string;
  medium: string;
  large: string;
  original: string;
};
