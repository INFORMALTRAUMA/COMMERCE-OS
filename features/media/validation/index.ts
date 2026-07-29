import { z } from "zod";

export const mediaEntityTypeSchema = z.enum(["PRODUCT", "CATEGORY", "STORE"]);

export const mediaAssetIdSchema = z.string().cuid("Invalid media asset id");

export const uploadMediaSchema = z.object({
  entityType: mediaEntityTypeSchema,
  productId: z.string().cuid().optional(),
  categoryId: z.string().cuid().optional(),
  alt: z.string().trim().max(200).optional(),
});

export const reorderMediaSchema = z.object({
  entityType: mediaEntityTypeSchema,
  productId: z.string().cuid().optional(),
  categoryId: z.string().cuid().optional(),
  orderedIds: z.array(z.string().cuid()).min(1),
});

export const updateMediaSchema = z.object({
  alt: z.string().trim().max(200).nullable().optional(),
  isPrimary: z.boolean().optional(),
});

export type UploadMediaSchema = z.infer<typeof uploadMediaSchema>;
export type ReorderMediaSchema = z.infer<typeof reorderMediaSchema>;
export type UpdateMediaSchema = z.infer<typeof updateMediaSchema>;

export function parseUploadMedia(input: unknown): UploadMediaSchema {
  return uploadMediaSchema.parse(input);
}

export function parseReorderMedia(input: unknown): ReorderMediaSchema {
  return reorderMediaSchema.parse(input);
}

export function parseUpdateMedia(input: unknown): UpdateMediaSchema {
  return updateMediaSchema.parse(input);
}
