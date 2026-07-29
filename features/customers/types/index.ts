export type CustomerProfileView = {
  id: string;
  email: string | null;
  firstName: string | null;
  lastName: string | null;
  phone: string | null;
  imageUrl: string | null;
  createdAt: string | null;
  storeName: string;
  role: string;
};

export type CustomerAddressView = {
  id: string;
  label: string | null;
  fullName: string;
  line1: string;
  line2: string | null;
  city: string;
  state: string;
  postalCode: string;
  country: string;
  phone: string | null;
  isDefaultShipping: boolean;
  isDefaultBilling: boolean;
  createdAt: string;
  updatedAt: string;
};

export type CustomerPreferencesView = {
  marketingEmails: boolean;
  orderEmails: boolean;
  smsUpdates: boolean;
  inAppOrders: boolean;
  inAppMarketing: boolean;
  whatsappUpdates: boolean;
  adminOrderAlerts: boolean;
  preferredLocale: string;
  preferredCurrency: string;
  updatedAt: string;
};

export type CustomerAccountSummary = {
  profile: CustomerProfileView;
  addressCount: number;
  defaultShippingAddress: CustomerAddressSummary | null;
  preferences: CustomerPreferencesView;
  recentOrderCount: number;
  recentOrders: CustomerOrderSummary[];
  recommendedProducts: CustomerProductSummary[];
  /**
   * The most recent order that is still in motion. Null when every order is
   * completed or cancelled — the landing page then skips the live-order block
   * rather than inventing a status to show.
   */
  activeOrder: CustomerActiveOrder | null;
};

export type CustomerActiveOrder = {
  id: string;
  orderNumber: string;
  status: string;
  itemCount: number;
  totalAmount: number;
  currency: string;
  productName: string | null;
  productSlug: string | null;
  imageUrl: string | null;
  estimatedDelivery: string | null;
};

export type CustomerOrderSummary = {
  id: string;
  orderNumber: string;
  status: string;
  totalAmount: number;
  currency: string;
  itemCount: number;
  productName: string | null;
  imageUrl: string | null;
  createdAt: string;
};

export type CustomerAddressSummary = {
  id: string;
  label: string | null;
  city: string;
  state: string;
  isDefaultShipping: boolean;
};

export type CustomerProductSummary = {
  id: string;
  name: string;
  slug: string;
  priceAmount: number;
  compareAtAmount: number | null;
  imageUrl: string | null;
};
