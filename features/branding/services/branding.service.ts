import type {
  BrandButtonStyle,
  StoreBrandTheme,
} from "@/generated/prisma/client";

import { appConfig } from "@/config/app.config";
import { brandingDefaults } from "@/config/branding.defaults";
import { PERMISSIONS } from "@/config/constants";
import { featureFlags } from "@/config/feature-flags";
import {
  resolveButtonStyle,
  resolveFontFamily,
} from "@/features/branding/lib/css-vars";
import { assertBrandingPermission } from "@/features/branding/services/branding-permissions";
import type {
  BrandThemeView,
  ResolvedBrandIdentity,
} from "@/features/branding/types";
import { parseUpdateBrandTheme } from "@/features/branding/validation";
import { ensureDeploymentStore } from "@/features/identity/services/store.service";
import type { AuthenticatedIdentity } from "@/features/identity/types";
import { getPrisma, isPrismaUniqueConflict } from "@/lib/db";
import { AppError } from "@/lib/errors";
import { createLogger } from "@/lib/logging";

const log = createLogger("branding.service");

function assertBrandingEnabled() {
  if (!featureFlags.branding) {
    throw new AppError("Theme & branding is disabled", {
      code: "BRANDING_DISABLED",
      statusCode: 503,
    });
  }
}

function toButtonEnum(style: string): BrandButtonStyle {
  switch (style) {
    case "soft":
      return "SOFT";
    case "outline":
      return "OUTLINE";
    default:
      return "SOLID";
  }
}

function coalesceColor(
  value: string | null | undefined,
  fallback: string,
): string {
  return value?.trim() || fallback;
}

export function toBrandThemeView(
  record: StoreBrandTheme,
  storeName: string,
): BrandThemeView {
  return {
    id: record.id,
    storeId: record.storeId,
    displayName: record.displayName,
    tagline: record.tagline,
    primary: coalesceColor(record.primary, brandingDefaults.primary),
    primaryHover: coalesceColor(
      record.primaryHover,
      brandingDefaults.primaryHover,
    ),
    background: coalesceColor(record.background, brandingDefaults.background),
    surface: coalesceColor(record.surface, brandingDefaults.surface),
    surfaceMuted: coalesceColor(
      record.surfaceMuted,
      brandingDefaults.surfaceMuted,
    ),
    textPrimary: coalesceColor(
      record.textPrimary,
      brandingDefaults.textPrimary,
    ),
    textSecondary: coalesceColor(
      record.textSecondary,
      brandingDefaults.textSecondary,
    ),
    border: coalesceColor(record.border, brandingDefaults.border),
    primaryForeground: coalesceColor(
      record.primaryForeground,
      brandingDefaults.primaryForeground,
    ),
    fontFamily: resolveFontFamily(record.fontFamily),
    radiusRem: record.radiusRem ?? brandingDefaults.radiusRem,
    buttonRadiusRem: record.buttonRadiusRem ?? brandingDefaults.buttonRadiusRem,
    buttonStyle: resolveButtonStyle(record.buttonStyle),
    logoUrl: record.logoUrl,
    faviconUrl: record.faviconUrl,
    metaTitle: record.metaTitle,
    metaDescription: record.metaDescription,
    storeName,
    updatedAt: record.updatedAt.toISOString(),
  };
}

async function ensureBrandTheme(storeId: string, storeName: string) {
  const prisma = getPrisma();
  const existing = await prisma.storeBrandTheme.findUnique({
    where: { storeId },
  });
  if (existing) {
    return toBrandThemeView(existing, storeName);
  }

  try {
    const created = await prisma.storeBrandTheme.create({
      data: {
        storeId,
        fontFamily: brandingDefaults.fontFamily,
        radiusRem: brandingDefaults.radiusRem,
        buttonRadiusRem: brandingDefaults.buttonRadiusRem,
        buttonStyle: "SOLID",
      },
    });
    log.info({ storeId }, "Brand theme created");
    return toBrandThemeView(created, storeName);
  } catch (error) {
    if (!isPrismaUniqueConflict(error)) {
      throw error;
    }
    const raced = await prisma.storeBrandTheme.findUniqueOrThrow({
      where: { storeId },
    });
    return toBrandThemeView(raced, storeName);
  }
}

export async function getBrandTheme(
  identity: AuthenticatedIdentity,
): Promise<BrandThemeView> {
  assertBrandingEnabled();
  assertBrandingPermission(
    identity.membership.role,
    PERMISSIONS.SETTINGS_VIEW,
  );
  return ensureBrandTheme(
    identity.membership.store.id,
    identity.membership.store.name,
  );
}

export async function updateBrandTheme(
  identity: AuthenticatedIdentity,
  input: unknown,
): Promise<BrandThemeView> {
  assertBrandingEnabled();
  assertBrandingPermission(
    identity.membership.role,
    PERMISSIONS.SETTINGS_EDIT,
  );
  const data = parseUpdateBrandTheme(input);
  const prisma = getPrisma();
  const storeId = identity.membership.store.id;
  await ensureBrandTheme(storeId, identity.membership.store.name);

  const updated = await prisma.storeBrandTheme.update({
    where: { storeId },
    data: {
      ...(data.displayName !== undefined
        ? { displayName: data.displayName }
        : {}),
      ...(data.tagline !== undefined ? { tagline: data.tagline } : {}),
      ...(data.primary !== undefined ? { primary: data.primary } : {}),
      ...(data.primaryHover !== undefined
        ? { primaryHover: data.primaryHover }
        : {}),
      ...(data.background !== undefined ? { background: data.background } : {}),
      ...(data.surface !== undefined ? { surface: data.surface } : {}),
      ...(data.surfaceMuted !== undefined
        ? { surfaceMuted: data.surfaceMuted }
        : {}),
      ...(data.textPrimary !== undefined
        ? { textPrimary: data.textPrimary }
        : {}),
      ...(data.textSecondary !== undefined
        ? { textSecondary: data.textSecondary }
        : {}),
      ...(data.border !== undefined ? { border: data.border } : {}),
      ...(data.primaryForeground !== undefined
        ? { primaryForeground: data.primaryForeground }
        : {}),
      ...(data.fontFamily !== undefined ? { fontFamily: data.fontFamily } : {}),
      ...(data.radiusRem !== undefined ? { radiusRem: data.radiusRem } : {}),
      ...(data.buttonRadiusRem !== undefined
        ? { buttonRadiusRem: data.buttonRadiusRem }
        : {}),
      ...(data.buttonStyle !== undefined
        ? { buttonStyle: toButtonEnum(data.buttonStyle) }
        : {}),
      ...(data.logoUrl !== undefined ? { logoUrl: data.logoUrl } : {}),
      ...(data.faviconUrl !== undefined ? { faviconUrl: data.faviconUrl } : {}),
      ...(data.metaTitle !== undefined ? { metaTitle: data.metaTitle } : {}),
      ...(data.metaDescription !== undefined
        ? { metaDescription: data.metaDescription }
        : {}),
    },
  });

  log.info({ storeId }, "Brand theme updated");
  return toBrandThemeView(updated, identity.membership.store.name);
}

/**
 * Public resolved theme for layouts — never throws for missing rows.
 */
export async function getResolvedBrandTheme(): Promise<BrandThemeView> {
  const store = await ensureDeploymentStore();
  if (!featureFlags.branding) {
    return {
      id: "platform-default",
      storeId: store.id,
      displayName: null,
      tagline: null,
      primary: brandingDefaults.primary,
      primaryHover: brandingDefaults.primaryHover,
      background: brandingDefaults.background,
      surface: brandingDefaults.surface,
      surfaceMuted: brandingDefaults.surfaceMuted,
      textPrimary: brandingDefaults.textPrimary,
      textSecondary: brandingDefaults.textSecondary,
      border: brandingDefaults.border,
      primaryForeground: brandingDefaults.primaryForeground,
      fontFamily: brandingDefaults.fontFamily,
      radiusRem: brandingDefaults.radiusRem,
      buttonRadiusRem: brandingDefaults.buttonRadiusRem,
      buttonStyle: brandingDefaults.buttonStyle,
      logoUrl: null,
      faviconUrl: null,
      metaTitle: null,
      metaDescription: null,
      storeName: store.name,
      updatedAt: new Date(0).toISOString(),
    };
  }
  return ensureBrandTheme(store.id, store.name);
}

export function resolveBrandIdentity(
  theme: BrandThemeView,
): ResolvedBrandIdentity {
  const displayName =
    theme.displayName?.trim() || theme.storeName || appConfig.name;
  return {
    displayName,
    tagline: theme.tagline,
    logoUrl: theme.logoUrl,
    faviconUrl: theme.faviconUrl,
    metaTitle: theme.metaTitle?.trim() || displayName,
    metaDescription:
      theme.metaDescription?.trim() ||
      theme.tagline?.trim() ||
      appConfig.description,
  };
}
