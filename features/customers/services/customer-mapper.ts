import type {
  CustomerAddress as PrismaAddress,
  CustomerPreference as PrismaPreference,
} from "@/generated/prisma/client";

import type { AuthenticatedIdentity } from "@/features/identity/types";
import type {
  CustomerAddressView,
  CustomerPreferencesView,
  CustomerProfileView,
} from "@/features/customers/types";

export function toCustomerProfileView(
  identity: AuthenticatedIdentity,
  phone: string | null,
  createdAt?: Date | null,
): CustomerProfileView {
  return {
    id: identity.user.id,
    email: identity.user.email,
    firstName: identity.user.firstName,
    lastName: identity.user.lastName,
    phone,
    imageUrl: identity.user.imageUrl,
    createdAt: createdAt?.toISOString() ?? null,
    storeName: identity.membership.store.name,
    role: identity.membership.role,
  };
}

export function toCustomerAddressView(
  record: PrismaAddress,
): CustomerAddressView {
  return {
    id: record.id,
    label: record.label,
    fullName: record.fullName,
    line1: record.line1,
    line2: record.line2,
    city: record.city,
    state: record.state,
    postalCode: record.postalCode,
    country: record.country,
    phone: record.phone,
    isDefaultShipping: record.isDefaultShipping,
    isDefaultBilling: record.isDefaultBilling,
    createdAt: record.createdAt.toISOString(),
    updatedAt: record.updatedAt.toISOString(),
  };
}

export function toCustomerPreferencesView(
  record: PrismaPreference,
): CustomerPreferencesView {
  return {
    marketingEmails: record.marketingEmails,
    orderEmails: record.orderEmails,
    smsUpdates: record.smsUpdates,
    inAppOrders: record.inAppOrders,
    inAppMarketing: record.inAppMarketing,
    whatsappUpdates: record.whatsappUpdates,
    adminOrderAlerts: record.adminOrderAlerts,
    preferredLocale: record.preferredLocale,
    preferredCurrency: record.preferredCurrency,
    updatedAt: record.updatedAt.toISOString(),
  };
}

export function defaultPreferencesView(): CustomerPreferencesView {
  return {
    marketingEmails: false,
    orderEmails: true,
    smsUpdates: false,
    inAppOrders: true,
    inAppMarketing: true,
    whatsappUpdates: false,
    adminOrderAlerts: true,
    preferredLocale: "en-IN",
    preferredCurrency: "INR",
    updatedAt: new Date(0).toISOString(),
  };
}
