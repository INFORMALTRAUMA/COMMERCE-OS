/**
 * Feature: customers
 * Customer accounts — profile, addresses, preferences; auth stays in Identity/Better Auth.
 */
export const featureName = "customers" as const;

export {
  getCustomerProfile,
  updateCustomerProfile,
  getAccountSummary,
  listCustomerAddresses,
  getCustomerAddress,
  createCustomerAddress,
  updateCustomerAddress,
  deleteCustomerAddress,
  getCustomerPreferences,
  updateCustomerPreferences,
} from "./services";

export type {
  CustomerProfileView,
  CustomerAddressView,
  CustomerPreferencesView,
  CustomerAccountSummary,
} from "./types";
