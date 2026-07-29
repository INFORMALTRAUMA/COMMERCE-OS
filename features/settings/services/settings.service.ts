import type { Prisma, StoreSettings } from "@/generated/prisma/client";

import { appConfig } from "@/config/app.config";
import { checkoutConfig } from "@/config/checkout.config";
import { PERMISSIONS } from "@/config/constants";
import { featureFlags } from "@/config/feature-flags";
import {
  defaultBusinessHours,
  defaultSocialLinks,
} from "@/features/settings/services/settings-defaults";
import { assertSettingsPermission } from "@/features/settings/services/settings-permissions";
import type {
  BusinessHours,
  ShippingMethodOverrides,
  SocialLinks,
  StoreSettingsView,
} from "@/features/settings/types";
import { parseUpdateStoreSettings } from "@/features/settings/validation";
import type { AuthenticatedIdentity } from "@/features/identity/types";
import { getPrisma, isPrismaUniqueConflict } from "@/lib/db";
import { AppError } from "@/lib/errors";
import { createLogger } from "@/lib/logging";

const log = createLogger("settings.service");

function assertStoreSettingsEnabled() {
  if (!featureFlags.storeSettings) {
    throw new AppError("Store settings are disabled", {
      code: "STORE_SETTINGS_DISABLED",
      statusCode: 503,
    });
  }
}

function asBusinessHours(value: unknown): BusinessHours {
  if (value && typeof value === "object") {
    return { ...defaultBusinessHours(), ...(value as BusinessHours) };
  }
  return defaultBusinessHours();
}

function asSocialLinks(value: unknown): SocialLinks {
  if (value && typeof value === "object") {
    return { ...defaultSocialLinks(), ...(value as SocialLinks) };
  }
  return defaultSocialLinks();
}

function asShippingOverrides(value: unknown): ShippingMethodOverrides {
  if (value && typeof value === "object" && !Array.isArray(value)) {
    return value as ShippingMethodOverrides;
  }
  return {};
}

export function toStoreSettingsView(record: StoreSettings): StoreSettingsView {
  return {
    id: record.id,
    storeId: record.storeId,
    legalName: record.legalName,
    tradeName: record.tradeName,
    gstin: record.gstin,
    addressLine1: record.addressLine1,
    addressLine2: record.addressLine2,
    city: record.city,
    region: record.region,
    postalCode: record.postalCode,
    countryCode: record.countryCode ?? checkoutConfig.defaultCountry,
    supportEmail: record.supportEmail,
    supportPhone: record.supportPhone,
    whatsappPhone: record.whatsappPhone,
    businessHours: asBusinessHours(record.businessHours),
    socialLinks: asSocialLinks(record.socialLinks),
    taxRateBps: record.taxRateBps,
    taxLabel: record.taxLabel,
    taxInclusive: record.taxInclusive,
    freeShippingMinAmount: record.freeShippingMinAmount,
    defaultShippingMethodId: record.defaultShippingMethodId,
    shippingOriginPostalCode: record.shippingOriginPostalCode,
    shippingMethodOverrides: asShippingOverrides(
      record.shippingMethodOverrides,
    ),
    currency: record.currency,
    timezone: record.timezone,
    locale: record.locale,
    orderNotifyEmail: record.orderNotifyEmail,
    fromEmailDisplay: record.fromEmailDisplay,
    fromEmailAddress: record.fromEmailAddress,
    updatedAt: record.updatedAt.toISOString(),
  };
}

async function ensureStoreSettings(storeId: string): Promise<StoreSettings> {
  const prisma = getPrisma();
  const existing = await prisma.storeSettings.findUnique({
    where: { storeId },
  });
  if (existing) {
    return existing;
  }

  try {
    const created = await prisma.storeSettings.create({
      data: {
        storeId,
        countryCode: checkoutConfig.defaultCountry,
        currency: appConfig.defaultCurrency,
        timezone: appConfig.defaultTimezone,
        locale: "en-IN",
        businessHours: defaultBusinessHours() as unknown as Prisma.InputJsonValue,
        socialLinks: defaultSocialLinks() as unknown as Prisma.InputJsonValue,
        taxLabel: checkoutConfig.tax.label,
        taxRateBps: checkoutConfig.tax.rateBps,
        taxInclusive: checkoutConfig.tax.inclusive,
        defaultShippingMethodId: checkoutConfig.shippingMethods[0]?.id ?? "standard",
      },
    });
    log.info({ storeId }, "Store settings created");
    return created;
  } catch (error) {
    if (!isPrismaUniqueConflict(error)) {
      throw error;
    }
    return prisma.storeSettings.findUniqueOrThrow({ where: { storeId } });
  }
}

export async function getStoreSettings(
  identity: AuthenticatedIdentity,
): Promise<StoreSettingsView> {
  assertStoreSettingsEnabled();
  assertSettingsPermission(
    identity.membership.role,
    PERMISSIONS.SETTINGS_VIEW,
  );
  const record = await ensureStoreSettings(identity.membership.store.id);
  return toStoreSettingsView(record);
}

export async function updateStoreSettings(
  identity: AuthenticatedIdentity,
  input: unknown,
): Promise<StoreSettingsView> {
  assertStoreSettingsEnabled();
  assertSettingsPermission(
    identity.membership.role,
    PERMISSIONS.SETTINGS_EDIT,
  );
  const data = parseUpdateStoreSettings(input);
  const prisma = getPrisma();
  const storeId = identity.membership.store.id;
  await ensureStoreSettings(storeId);

  const updated = await prisma.storeSettings.update({
    where: { storeId },
    data: {
      ...(data.legalName !== undefined ? { legalName: data.legalName } : {}),
      ...(data.tradeName !== undefined ? { tradeName: data.tradeName } : {}),
      ...(data.gstin !== undefined ? { gstin: data.gstin } : {}),
      ...(data.addressLine1 !== undefined
        ? { addressLine1: data.addressLine1 }
        : {}),
      ...(data.addressLine2 !== undefined
        ? { addressLine2: data.addressLine2 }
        : {}),
      ...(data.city !== undefined ? { city: data.city } : {}),
      ...(data.region !== undefined ? { region: data.region } : {}),
      ...(data.postalCode !== undefined ? { postalCode: data.postalCode } : {}),
      ...(data.countryCode !== undefined
        ? { countryCode: data.countryCode }
        : {}),
      ...(data.supportEmail !== undefined
        ? { supportEmail: data.supportEmail }
        : {}),
      ...(data.supportPhone !== undefined
        ? { supportPhone: data.supportPhone }
        : {}),
      ...(data.whatsappPhone !== undefined
        ? { whatsappPhone: data.whatsappPhone }
        : {}),
      ...(data.businessHours !== undefined
        ? {
            businessHours:
              data.businessHours as unknown as Prisma.InputJsonValue,
          }
        : {}),
      ...(data.socialLinks !== undefined
        ? {
            socialLinks: data.socialLinks as unknown as Prisma.InputJsonValue,
          }
        : {}),
      ...(data.taxRateBps !== undefined ? { taxRateBps: data.taxRateBps } : {}),
      ...(data.taxLabel !== undefined ? { taxLabel: data.taxLabel } : {}),
      ...(data.taxInclusive !== undefined
        ? { taxInclusive: data.taxInclusive }
        : {}),
      ...(data.freeShippingMinAmount !== undefined
        ? { freeShippingMinAmount: data.freeShippingMinAmount }
        : {}),
      ...(data.defaultShippingMethodId !== undefined
        ? { defaultShippingMethodId: data.defaultShippingMethodId }
        : {}),
      ...(data.shippingOriginPostalCode !== undefined
        ? { shippingOriginPostalCode: data.shippingOriginPostalCode }
        : {}),
      ...(data.shippingMethodOverrides !== undefined
        ? {
            shippingMethodOverrides:
              data.shippingMethodOverrides as unknown as Prisma.InputJsonValue,
          }
        : {}),
      ...(data.currency !== undefined ? { currency: data.currency } : {}),
      ...(data.timezone !== undefined ? { timezone: data.timezone } : {}),
      ...(data.locale !== undefined ? { locale: data.locale } : {}),
      ...(data.orderNotifyEmail !== undefined
        ? { orderNotifyEmail: data.orderNotifyEmail }
        : {}),
      ...(data.fromEmailDisplay !== undefined
        ? { fromEmailDisplay: data.fromEmailDisplay }
        : {}),
      ...(data.fromEmailAddress !== undefined
        ? { fromEmailAddress: data.fromEmailAddress }
        : {}),
    },
  });

  log.info({ storeId }, "Store settings updated");
  return toStoreSettingsView(updated);
}

/** Public read for commerce resolution — no auth. */
export async function getStoreSettingsRecord(
  storeId: string,
): Promise<StoreSettings | null> {
  if (!featureFlags.storeSettings) {
    return null;
  }
  const prisma = getPrisma();
  return prisma.storeSettings.findUnique({ where: { storeId } });
}
