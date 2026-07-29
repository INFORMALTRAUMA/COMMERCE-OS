export type DayKey =
  | "mon"
  | "tue"
  | "wed"
  | "thu"
  | "fri"
  | "sat"
  | "sun";

export type DayHours = {
  open: string;
  close: string;
  closed: boolean;
};

export type BusinessHours = Record<DayKey, DayHours>;

export type SocialLinks = {
  website?: string | null;
  instagram?: string | null;
  facebook?: string | null;
  twitter?: string | null;
  youtube?: string | null;
  linkedin?: string | null;
};

export type ShippingMethodOverride = {
  enabled: boolean;
  amountMinor?: number | null;
};

export type ShippingMethodOverrides = Record<string, ShippingMethodOverride>;

export type StoreSettingsView = {
  id: string;
  storeId: string;
  legalName: string | null;
  tradeName: string | null;
  gstin: string | null;
  addressLine1: string | null;
  addressLine2: string | null;
  city: string | null;
  region: string | null;
  postalCode: string | null;
  countryCode: string;
  supportEmail: string | null;
  supportPhone: string | null;
  whatsappPhone: string | null;
  businessHours: BusinessHours;
  socialLinks: SocialLinks;
  taxRateBps: number | null;
  taxLabel: string | null;
  taxInclusive: boolean | null;
  freeShippingMinAmount: number | null;
  defaultShippingMethodId: string | null;
  shippingOriginPostalCode: string | null;
  shippingMethodOverrides: ShippingMethodOverrides;
  currency: string | null;
  timezone: string | null;
  locale: string | null;
  orderNotifyEmail: string | null;
  fromEmailDisplay: string | null;
  fromEmailAddress: string | null;
  updatedAt: string;
};

export type ResolvedCommerceSettings = {
  currency: string;
  timezone: string;
  locale: string;
  tax: {
    rateBps: number;
    label: string;
    inclusive: boolean;
  };
  freeShippingMinAmount: number | null;
  defaultShippingMethodId: string;
  shippingMethods: Array<{
    id: string;
    label: string;
    description: string;
    amountMinor: number;
    estimatedDaysMin: number;
    estimatedDaysMax: number;
    enabled: boolean;
  }>;
  contact: {
    supportEmail: string | null;
    supportPhone: string | null;
    orderNotifyEmail: string | null;
  };
};
