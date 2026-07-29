-- CreateTable
CREATE TABLE "store_settings" (
    "id" TEXT NOT NULL,
    "storeId" TEXT NOT NULL,
    "legalName" TEXT,
    "tradeName" TEXT,
    "gstin" TEXT,
    "addressLine1" TEXT,
    "addressLine2" TEXT,
    "city" TEXT,
    "region" TEXT,
    "postalCode" TEXT,
    "countryCode" TEXT DEFAULT 'IN',
    "supportEmail" TEXT,
    "supportPhone" TEXT,
    "whatsappPhone" TEXT,
    "businessHours" JSONB,
    "socialLinks" JSONB,
    "taxRateBps" INTEGER,
    "taxLabel" TEXT,
    "taxInclusive" BOOLEAN,
    "freeShippingMinAmount" INTEGER,
    "defaultShippingMethodId" TEXT,
    "shippingOriginPostalCode" TEXT,
    "shippingMethodOverrides" JSONB,
    "currency" TEXT,
    "timezone" TEXT,
    "locale" TEXT,
    "orderNotifyEmail" TEXT,
    "fromEmailDisplay" TEXT,
    "fromEmailAddress" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "store_settings_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "store_settings_storeId_key" ON "store_settings"("storeId");

-- AddForeignKey
ALTER TABLE "store_settings" ADD CONSTRAINT "store_settings_storeId_fkey" FOREIGN KEY ("storeId") REFERENCES "stores"("id") ON DELETE CASCADE ON UPDATE CASCADE;
