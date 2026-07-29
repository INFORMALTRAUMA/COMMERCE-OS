import {
  DeleteObjectCommand,
  PutObjectCommand,
  S3Client,
} from "@aws-sdk/client-s3";

import { createLogger } from "@/lib/logging";

import type { ObjectStorageProvider, PutObjectInput, StoredObject } from "../types";

const log = createLogger("storage.s3");

type S3ProviderOptions = {
  bucket: string;
  publicUrl: string;
  accessKeyId: string;
  secretAccessKey: string;
  region?: string;
  /** Supabase and other S3-compatible endpoints */
  endpoint?: string;
  forcePathStyle?: boolean;
};

/**
 * S3-compatible object storage (AWS S3, Supabase Storage, MinIO, R2, …).
 */
export function createS3StorageProvider(
  options: S3ProviderOptions,
): ObjectStorageProvider {
  const client = new S3Client({
    region: options.region ?? "auto",
    endpoint: options.endpoint,
    forcePathStyle: options.forcePathStyle ?? Boolean(options.endpoint),
    credentials: {
      accessKeyId: options.accessKeyId,
      secretAccessKey: options.secretAccessKey,
    },
  });

  const publicBase = options.publicUrl.replace(/\/$/, "");

  return {
    name: options.endpoint ? "supabase" : "s3",

    async putObject(input: PutObjectInput): Promise<StoredObject> {
      await client.send(
        new PutObjectCommand({
          Bucket: options.bucket,
          Key: input.storageKey,
          Body: input.body,
          ContentType: input.contentType,
          CacheControl: "public, max-age=31536000, immutable",
        }),
      );

      const url = `${publicBase}/${input.storageKey}`;
      log.info({ storageKey: input.storageKey }, "Object stored remotely");

      return {
        storageKey: input.storageKey,
        url,
        byteSize: input.body.byteLength,
        contentType: input.contentType,
      };
    },

    async deleteObject(storageKey: string): Promise<void> {
      try {
        await client.send(
          new DeleteObjectCommand({
            Bucket: options.bucket,
            Key: storageKey,
          }),
        );
      } catch (error) {
        log.warn({ storageKey, err: String(error) }, "Remote delete failed");
      }
    },

    getPublicUrl(storageKey: string): string {
      return `${publicBase}/${storageKey}`;
    },
  };
}
