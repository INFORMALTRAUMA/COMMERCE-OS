-- CreateEnum
CREATE TYPE "HomepageSectionType" AS ENUM ('HERO', 'FEATURED_PRODUCTS', 'CATEGORIES', 'PROMO', 'TESTIMONIALS');

-- CreateTable
CREATE TABLE "homepages" (
    "id" TEXT NOT NULL,
    "storeId" TEXT NOT NULL,
    "publishedAt" TIMESTAMP(3),
    "publishedPayload" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "homepages_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "homepage_sections" (
    "id" TEXT NOT NULL,
    "homepageId" TEXT NOT NULL,
    "type" "HomepageSectionType" NOT NULL,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "enabled" BOOLEAN NOT NULL DEFAULT true,
    "content" JSONB NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "homepage_sections_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "homepages_storeId_key" ON "homepages"("storeId");

-- CreateIndex
CREATE INDEX "homepage_sections_homepageId_sortOrder_idx" ON "homepage_sections"("homepageId", "sortOrder");

-- AddForeignKey
ALTER TABLE "homepages" ADD CONSTRAINT "homepages_storeId_fkey" FOREIGN KEY ("storeId") REFERENCES "stores"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "homepage_sections" ADD CONSTRAINT "homepage_sections_homepageId_fkey" FOREIGN KEY ("homepageId") REFERENCES "homepages"("id") ON DELETE CASCADE ON UPDATE CASCADE;
