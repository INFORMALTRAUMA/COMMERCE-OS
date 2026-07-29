/**
 * Feature: media
 * Owns uploads, optimisation, variants, and object-storage integration.
 */
export const featureName = "media" as const;

export {
  listMediaForEntity,
  uploadMedia,
  uploadManyMedia,
  replaceMedia,
  updateMedia,
  deleteMedia,
  reorderMedia,
  deleteAllMediaForProduct,
} from "./services/media.service";

export {
  uploadMediaAction,
  uploadManyMediaAction,
  replaceMediaAction,
  deleteMediaAction,
  reorderMediaAction,
  updateMediaAction,
} from "./api/media-actions";

export { MediaUploader } from "./components/media-uploader";

export type {
  MediaAsset,
  MediaVariant,
  MediaEntityType,
  MediaVariantKind,
  MediaSrcSet,
} from "./types";

export { toMediaSrcSet } from "./services/media-mapper";
