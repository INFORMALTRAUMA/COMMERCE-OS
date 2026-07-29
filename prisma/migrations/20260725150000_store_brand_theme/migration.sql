-- CreateEnum
CREATE TYPE "BrandButtonStyle" AS ENUM ('SOLID', 'SOFT', 'OUTLINE');

-- CreateTable
CREATE TABLE "store_brand_themes" (
    "id" TEXT NOT NULL,
    "storeId" TEXT NOT NULL,
    "displayName" TEXT,
    "tagline" TEXT,
    "primary" TEXT,
    "primaryHover" TEXT,
    "background" TEXT,
    "surface" TEXT,
    "surfaceMuted" TEXT,
    "textPrimary" TEXT,
    "textSecondary" TEXT,
    "border" TEXT,
    "primaryForeground" TEXT,
    "fontFamily" TEXT NOT NULL DEFAULT 'geist',
    "radiusRem" DOUBLE PRECISION NOT NULL DEFAULT 0.5,
    "buttonRadiusRem" DOUBLE PRECISION NOT NULL DEFAULT 0.5,
    "buttonStyle" "BrandButtonStyle" NOT NULL DEFAULT 'SOLID',
    "logoUrl" TEXT,
    "faviconUrl" TEXT,
    "metaTitle" TEXT,
    "metaDescription" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "store_brand_themes_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "store_brand_themes_storeId_key" ON "store_brand_themes"("storeId");

-- AddForeignKey
ALTER TABLE "store_brand_themes" ADD CONSTRAINT "store_brand_themes_storeId_fkey" FOREIGN KEY ("storeId") REFERENCES "stores"("id") ON DELETE CASCADE ON UPDATE CASCADE;
