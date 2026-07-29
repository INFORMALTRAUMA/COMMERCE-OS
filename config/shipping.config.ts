/**
 * Shipping / courier configuration — replaceable providers.
 * Business rules stay in Orders; adapters only talk to carriers.
 */
export const shippingConfig = {
  /** Active courier adapter id until env-driven multi-courier is needed. */
  defaultProvider: "manual" as const,
  providers: {
    manual: {
      id: "manual",
      label: "Manual tracking",
      /** Template with `{trackingNumber}` — optional for manual entries. */
      trackingUrlTemplate: null as string | null,
    },
    /** Placeholder for future Delhivery integration. */
    delhivery: {
      id: "delhivery",
      label: "Delhivery",
      trackingUrlTemplate:
        "https://www.delhivery.com/track/package/{trackingNumber}",
    },
    /** Placeholder for future Shiprocket integration. */
    shiprocket: {
      id: "shiprocket",
      label: "Shiprocket",
      trackingUrlTemplate: null as string | null,
    },
  },
} as const;

export type ShippingConfig = typeof shippingConfig;
export type CourierProviderId = keyof typeof shippingConfig.providers;
