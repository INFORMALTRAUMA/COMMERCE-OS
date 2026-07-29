export type StoredObject = {
  storageKey: string;
  url: string;
  byteSize: number;
  contentType: string;
};

export type PutObjectInput = {
  storageKey: string;
  body: Buffer;
  contentType: string;
};

export type ObjectStorageProvider = {
  readonly name: "local" | "s3" | "supabase";
  putObject(input: PutObjectInput): Promise<StoredObject>;
  deleteObject(storageKey: string): Promise<void>;
  getPublicUrl(storageKey: string): string;
};
