/**
 * Notifications types — channel-agnostic contracts.
 * Business logic talks to MessageChannelProvider, never SDKs.
 */

export type NotificationChannelId = "email" | "in_app" | "sms" | "whatsapp";

export type NotificationCategoryId =
  | "ORDER"
  | "MARKETING"
  | "ADMIN"
  | "SYSTEM";

export type NotificationAudienceId = "CUSTOMER" | "ADMIN";

export type NotificationTypeId =
  | "ORDER_PLACED"
  | "ORDER_PAID"
  | "ORDER_SHIPPED"
  | "ORDER_COMPLETED"
  | "ORDER_CANCELLED"
  | "MARKETING_PROMO"
  | "ADMIN_NEW_ORDER"
  | "ADMIN_ORDER_PAID"
  | "SYSTEM";

/** Provider-agnostic outbound message. */
export type OutboundMessage = {
  to: string;
  subject?: string;
  title: string;
  body: string;
  html?: string;
  metadata?: Record<string, string>;
};

export type ChannelSendResult = {
  externalId: string | null;
  rawStatus?: string;
};

/**
 * Replaceable messaging channel adapter.
 * Email / SMS / WhatsApp implement this — swap without touching business rules.
 */
export interface MessageChannelProvider {
  readonly channel: NotificationChannelId;
  readonly id: string;
  send(message: OutboundMessage): Promise<ChannelSendResult>;
}

export type DispatchNotificationInput = {
  storeId: string;
  audience: NotificationAudienceId;
  category: NotificationCategoryId;
  type: NotificationTypeId;
  title: string;
  body: string;
  href?: string;
  /** In-app recipient (required for IN_APP). */
  userId?: string | null;
  email?: string | null;
  phone?: string | null;
  /** Force channels; otherwise resolved from prefs + audience. */
  channels?: NotificationChannelId[];
  metadata?: Record<string, string>;
};

export type NotificationView = {
  id: string;
  audience: NotificationAudienceId;
  category: NotificationCategoryId;
  type: string;
  title: string;
  body: string;
  href: string | null;
  readAt: string | null;
  createdAt: string;
};

export type NotificationCentreView = {
  items: NotificationView[];
  unreadCount: number;
  page: number;
  pageSize: number;
  totalItems: number;
};

export type NotificationPreferencesView = {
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
