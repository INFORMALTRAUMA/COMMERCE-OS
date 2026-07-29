import type { MessageChannelProvider } from "@/features/notifications/types";
import { AppError } from "@/lib/errors";

/**
 * SMS stub — swap for Twilio (or other) without changing notification.service.
 */
export const stubSmsProvider: MessageChannelProvider = {
  channel: "sms",
  id: "sms_stub",
  async send() {
    throw new AppError("SMS provider is not configured yet", {
      code: "SMS_PROVIDER_UNAVAILABLE",
      statusCode: 503,
    });
  },
};

/**
 * WhatsApp stub — swap for Meta Cloud API without changing notification.service.
 */
export const stubWhatsAppProvider: MessageChannelProvider = {
  channel: "whatsapp",
  id: "whatsapp_stub",
  async send() {
    throw new AppError("WhatsApp provider is not configured yet", {
      code: "WHATSAPP_PROVIDER_UNAVAILABLE",
      statusCode: 503,
    });
  },
};
