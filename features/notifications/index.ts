/**
 * Feature: notifications
 * Multi-channel messaging (email, in-app; SMS/WhatsApp providers swappable).
 */
export const featureName = "notifications" as const;

export {
  dispatchNotification,
  enqueueNotification,
  notifyOrderEvent,
  notifyMarketingPromo,
  listCustomerNotifications,
  listAdminNotifications,
  getUnreadCount,
  markNotificationRead,
  markAllNotificationsRead,
} from "./services";

export type {
  NotificationView,
  NotificationCentreView,
  NotificationPreferencesView,
  MessageChannelProvider,
  DispatchNotificationInput,
} from "./types";
