-- Migrate User from external-auth sync model to Better Auth identity model.
-- Preserve existing user rows and commerce relationships.

-- New Better Auth core columns on users
ALTER TABLE "users" ADD COLUMN IF NOT EXISTS "name" TEXT;
ALTER TABLE "users" ADD COLUMN IF NOT EXISTS "emailVerified" BOOLEAN NOT NULL DEFAULT false;
ALTER TABLE "users" ADD COLUMN IF NOT EXISTS "image" TEXT;

-- Backfill display name + image from legacy columns
UPDATE "users"
SET
  "name" = COALESCE(
    NULLIF(TRIM(CONCAT(COALESCE("firstName", ''), ' ', COALESCE("lastName", ''))), ''),
    NULLIF("email", ''),
    "id"
  ),
  "image" = COALESCE("image", "imageUrl"),
  "emailVerified" = true
WHERE "name" IS NULL OR "image" IS NULL;

-- Ensure every user has a unique email (required by Better Auth)
UPDATE "users"
SET "email" = CONCAT('user+', "id", '@local.invalid')
WHERE "email" IS NULL OR TRIM("email") = '';

-- Deduplicate emails if any collide (append id suffix)
UPDATE "users" u
SET "email" = CONCAT(split_part(u."email", '@', 1), '+', u."id", '@', split_part(u."email", '@', 2))
WHERE EXISTS (
  SELECT 1 FROM "users" other
  WHERE other."email" = u."email" AND other."id" <> u."id" AND other."id" < u."id"
);

ALTER TABLE "users" ALTER COLUMN "name" SET NOT NULL;
ALTER TABLE "users" ALTER COLUMN "email" SET NOT NULL;

DROP INDEX IF EXISTS "users_clerkUserId_key";
DROP INDEX IF EXISTS "users_email_idx";

ALTER TABLE "users" DROP COLUMN IF EXISTS "clerkUserId";
ALTER TABLE "users" DROP COLUMN IF EXISTS "imageUrl";

CREATE UNIQUE INDEX IF NOT EXISTS "users_email_key" ON "users"("email");

-- Better Auth session / account / verification tables
CREATE TABLE IF NOT EXISTS "sessions" (
    "id" TEXT NOT NULL,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "token" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "ipAddress" TEXT,
    "userAgent" TEXT,
    "userId" TEXT NOT NULL,

    CONSTRAINT "sessions_pkey" PRIMARY KEY ("id")
);

CREATE TABLE IF NOT EXISTS "accounts" (
    "id" TEXT NOT NULL,
    "accountId" TEXT NOT NULL,
    "providerId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "accessToken" TEXT,
    "refreshToken" TEXT,
    "idToken" TEXT,
    "accessTokenExpiresAt" TIMESTAMP(3),
    "refreshTokenExpiresAt" TIMESTAMP(3),
    "scope" TEXT,
    "password" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "accounts_pkey" PRIMARY KEY ("id")
);

CREATE TABLE IF NOT EXISTS "verifications" (
    "id" TEXT NOT NULL,
    "identifier" TEXT NOT NULL,
    "value" TEXT NOT NULL,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "verifications_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX IF NOT EXISTS "sessions_token_key" ON "sessions"("token");
CREATE INDEX IF NOT EXISTS "sessions_userId_idx" ON "sessions"("userId");
CREATE INDEX IF NOT EXISTS "accounts_userId_idx" ON "accounts"("userId");
CREATE INDEX IF NOT EXISTS "verifications_identifier_idx" ON "verifications"("identifier");

DO $$ BEGIN
  ALTER TABLE "sessions" ADD CONSTRAINT "sessions_userId_fkey"
    FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  ALTER TABLE "accounts" ADD CONSTRAINT "accounts_userId_fkey"
    FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
EXCEPTION WHEN duplicate_object THEN NULL; END $$;
