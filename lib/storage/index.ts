export type { StoredObject, PutObjectInput, ObjectStorageProvider } from "./types";
export {
  getObjectStorage,
  putObject,
  deleteObject,
  getPublicUrl,
  deleteStoredObject,
} from "./object-storage";
export { createLocalStorageProvider } from "./providers/local";
export { createS3StorageProvider } from "./providers/s3";
