-- CreateEnum
CREATE TYPE "SpotlightAudience" AS ENUM ('EVERYONE', 'FIRST_VISIT', 'RETURNING', 'HAS_CART', 'EMPTY_CART', 'WEEKEND', 'WEEKDAY');

-- CreateTable
CREATE TABLE "spotlight_boards" (
    "id" TEXT NOT NULL,
    "storeId" TEXT NOT NULL,
    "rotationMs" INTEGER NOT NULL DEFAULT 7000,
    "publishedAt" TIMESTAMP(3),
    "publishedPayload" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "spotlight_boards_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "spotlight_items" (
    "id" TEXT NOT NULL,
    "spotlightBoardId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "eyebrow" TEXT,
    "headline" TEXT NOT NULL,
    "description" TEXT,
    "ctaLabel" TEXT,
    "ctaHref" TEXT,
    "iconKey" TEXT,
    "backgroundTone" TEXT NOT NULL DEFAULT 'muted',
    "textTone" TEXT NOT NULL DEFAULT 'ink',
    "audience" "SpotlightAudience" NOT NULL DEFAULT 'EVERYONE',
    "priority" INTEGER NOT NULL DEFAULT 0,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "enabled" BOOLEAN NOT NULL DEFAULT true,
    "startsAt" TIMESTAMP(3),
    "endsAt" TIMESTAMP(3),
    "showCountdown" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "spotlight_items_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "spotlight_boards_storeId_key" ON "spotlight_boards"("storeId");

-- CreateIndex
CREATE INDEX "spotlight_items_spotlightBoardId_sortOrder_idx" ON "spotlight_items"("spotlightBoardId", "sortOrder");

-- CreateIndex
CREATE INDEX "spotlight_items_spotlightBoardId_priority_sortOrder_idx" ON "spotlight_items"("spotlightBoardId", "priority", "sortOrder");

-- AddForeignKey
ALTER TABLE "spotlight_boards" ADD CONSTRAINT "spotlight_boards_storeId_fkey" FOREIGN KEY ("storeId") REFERENCES "stores"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "spotlight_items" ADD CONSTRAINT "spotlight_items_spotlightBoardId_fkey" FOREIGN KEY ("spotlightBoardId") REFERENCES "spotlight_boards"("id") ON DELETE CASCADE ON UPDATE CASCADE;
