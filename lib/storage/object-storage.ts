import { env } from "@/config/env";
import { createLogger } from "@/lib/logging";

import { createLocalStorageProvider } from "./providers/local";
import { createS3StorageProvider } from "./providers/s3";
import type { ObjectStorageProvider, PutObjectInput, StoredObject } from "./types";

const log = createLogger("storage");

let cachedProvider: ObjectStorageProvider | null = null;

/**
 * Resolve configured object storage provider.
 * Falls back to local when remote credentials are incomplete.
 */
export function getObjectStorage(): ObjectStorageProvider {
  if (cachedProvider) {
    return cachedProvider;
  }

  const server = env.server();

  if (server.STORAGE_PROVIDER === "local") {
    const provider = createLocalStorageProvider();
    cachedProvider = provider;
    return provider;
  }

  const bucket = server.STORAGE_BUCKET;
  const publicUrl = server.STORAGE_PUBLIC_URL;
  const accessKey = server.STORAGE_ACCESS_KEY;
  const secretKey = server.STORAGE_SECRET_KEY;

  if (!bucket || !publicUrl || !accessKey || !secretKey) {
    log.warn(
      { provider: server.STORAGE_PROVIDER },
      "Remote storage incomplete — using local provider",
    );
    const provider = createLocalStorageProvider();
    cachedProvider = provider;
    return provider;
  }

  const provider = createS3StorageProvider({
    bucket,
    publicUrl,
    accessKeyId: accessKey,
    secretAccessKey: secretKey,
    endpoint:
      server.STORAGE_PROVIDER === "supabase"
        ? publicUrl.replace(/\/storage\/v1\/object\/public\/.+$/, "/storage/v1/s3")
        : undefined,
    forcePathStyle: server.STORAGE_PROVIDER === "supabase",
  });
  cachedProvider = provider;
  return provider;
}

export async function putObject(input: PutObjectInput): Promise<StoredObject> {
  return getObjectStorage().putObject(input);
}

export async function deleteObject(storageKey: string): Promise<void> {
  return getObjectStorage().deleteObject(storageKey);
}

export function getPublicUrl(storageKey: string): string {
  return getObjectStorage().getPublicUrl(storageKey);
}

/** @deprecated Use deleteObject */
export async function deleteStoredObject(storageKey: string): Promise<void> {
  return deleteObject(storageKey);
}
