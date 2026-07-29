import { appConfig } from "@/config/app.config";
import { checkoutConfig } from "@/config/checkout.config";
import { featureFlags } from "@/config/feature-flags";
import { ensureDeploymentStore } from "@/features/identity/services/store.service";
import {
  getStoreSettingsRecord,
  toStoreSettingsView,
} from "@/features/settings/services/settings.service";
import type { ResolvedCommerceSettings } from "@/features/settings/types";

/**
 * Merge platform checkout/app config with persisted store settings.
 * Used by checkout pricing and storefront money formatting.
 */
export async function resolveCommerceSettings(
  storeId?: string,
): Promise<ResolvedCommerceSettings> {
  const store = storeId
    ? { id: storeId }
    : await ensureDeploymentStore();

  const record =
    featureFlags.storeSettings
      ? await getStoreSettingsRecord(store.id)
      : null;
  const settings = record ? toStoreSettingsView(record) : null;

  const shippingMethods = checkoutConfig.shippingMethods.map((method) => {
    const override = settings?.shippingMethodOverrides?.[method.id];
    return {
      id: method.id,
      label: method.label,
      description: method.description,
      amountMinor:
        override?.amountMinor != null ? override.amountMinor : method.amountMinor,
      estimatedDaysMin: method.estimatedDaysMin,
      estimatedDaysMax: method.estimatedDaysMax,
      enabled: override?.enabled ?? true,
    };
  });

  const enabledMethods = shippingMethods.filter((method) => method.enabled);
  const defaultId =
    settings?.defaultShippingMethodId &&
    enabledMethods.some((method) => method.id === settings.defaultShippingMethodId)
      ? settings.defaultShippingMethodId
      : enabledMethods[0]?.id ??
        checkoutConfig.shippingMethods[0]?.id ??
        "standard";

  return {
    currency:
      settings?.currency?.trim() ||
      checkoutConfig.currency ||
      appConfig.defaultCurrency,
    timezone:
      settings?.timezone?.trim() || appConfig.defaultTimezone,
    locale: settings?.locale?.trim() || "en-IN",
    tax: {
      rateBps: settings?.taxRateBps ?? checkoutConfig.tax.rateBps,
      label: settings?.taxLabel?.trim() || checkoutConfig.tax.label,
      inclusive: settings?.taxInclusive ?? checkoutConfig.tax.inclusive,
    },
    freeShippingMinAmount: settings?.freeShippingMinAmount ?? null,
    defaultShippingMethodId: defaultId,
    shippingMethods,
    contact: {
      supportEmail: settings?.supportEmail ?? null,
      supportPhone: settings?.supportPhone ?? null,
      orderNotifyEmail: settings?.orderNotifyEmail ?? null,
    },
  };
}

export async function resolveStoreCurrency(): Promise<string> {
  const commerce = await resolveCommerceSettings();
  return commerce.currency;
}
