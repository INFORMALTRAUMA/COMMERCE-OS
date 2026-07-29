import type { MessageChannelProvider } from "@/features/notifications/types";
import { AppError } from "@/lib/errors";
import { createLogger } from "@/lib/logging";

const log = createLogger("notifications.email.console");

/**
 * Dev / fallback email provider — logs instead of sending.
 */
export const consoleEmailProvider: MessageChannelProvider = {
  channel: "email",
  id: "console",
  async send(message) {
    log.info(
      {
        to: message.to,
        subject: message.subject ?? message.title,
        body: message.body.slice(0, 200),
      },
      "Console email (not delivered)",
    );
    return { externalId: `console_${Date.now()}`, rawStatus: "logged" };
  },
};

/**
 * Resend email provider — HTTP API, no SDK coupling in business logic.
 */
export function createResendEmailProvider(
  apiKey: string,
): MessageChannelProvider {
  return {
    channel: "email",
    id: "resend",
    async send(message) {
      const from =
        message.metadata?.from ??
        process.env.EMAIL_FROM ??
        "Commerce OS <onboarding@resend.dev>";

      const response = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${apiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from,
          to: [message.to],
          subject: message.subject ?? message.title,
          html: message.html ?? `<p>${escapeHtml(message.body)}</p>`,
          text: message.body,
          tags: message.metadata
            ? Object.entries(message.metadata)
                .filter(([key]) => key !== "from")
                .map(([name, value]) => ({ name, value }))
            : undefined,
        }),
      });

      if (!response.ok) {
        const detail = await response.text();
        throw new AppError(
          `Email provider failed to send (${response.status}): ${detail.slice(0, 120)}`,
          {
            code: "EMAIL_PROVIDER_FAILED",
            statusCode: 502,
          },
        );
      }

      const payload = (await response.json()) as { id?: string };
      return {
        externalId: payload.id ?? null,
        rawStatus: "sent",
      };
    },
  };
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}
