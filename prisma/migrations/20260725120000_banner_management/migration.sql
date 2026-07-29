-- CreateEnum
CREATE TYPE "BannerPlacement" AS ENUM ('HOMEPAGE_TOP', 'HOMEPAGE_MID', 'GLOBAL');

-- CreateTable
CREATE TABLE "banner_boards" (
    "id" TEXT NOT NULL,
    "storeId" TEXT NOT NULL,
    "publishedAt" TIMESTAMP(3),
    "publishedPayload" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "banner_boards_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "banners" (
    "id" TEXT NOT NULL,
    "bannerBoardId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "headline" TEXT,
    "subheadline" TEXT,
    "desktopImageUrl" TEXT NOT NULL,
    "mobileImageUrl" TEXT,
    "alt" TEXT,
    "ctaLabel" TEXT,
    "ctaHref" TEXT,
    "placement" "BannerPlacement" NOT NULL DEFAULT 'HOMEPAGE_TOP',
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "enabled" BOOLEAN NOT NULL DEFAULT true,
    "startsAt" TIMESTAMP(3),
    "endsAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "banners_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "banner_boards_storeId_key" ON "banner_boards"("storeId");

-- CreateIndex
CREATE INDEX "banners_bannerBoardId_sortOrder_idx" ON "banners"("bannerBoardId", "sortOrder");

-- CreateIndex
CREATE INDEX "banners_bannerBoardId_placement_sortOrder_idx" ON "banners"("bannerBoardId", "placement", "sortOrder");

-- AddForeignKey
ALTER TABLE "banner_boards" ADD CONSTRAINT "banner_boards_storeId_fkey" FOREIGN KEY ("storeId") REFERENCES "stores"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "banners" ADD CONSTRAINT "banners_bannerBoardId_fkey" FOREIGN KEY ("bannerBoardId") REFERENCES "banner_boards"("id") ON DELETE CASCADE ON UPDATE CASCADE;
