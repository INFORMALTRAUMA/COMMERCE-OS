import "server-only";

import nodemailer from "nodemailer";
import { render } from "@react-email/render";

import { createLogger } from "@/lib/logging";

const log = createLogger("auth.email");

function smtpConfigured() {
  return Boolean(
    process.env.SMTP_HOST &&
      process.env.SMTP_USER &&
      process.env.SMTP_PASS,
  );
}

function createTransport() {
  const port = Number(process.env.SMTP_PORT ?? 465);
  const secure =
    process.env.SMTP_SECURE === "true" ||
    process.env.SMTP_SECURE === "1" ||
    port === 465;

  return nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port,
    secure,
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });
}

function fromAddress() {
  return (
    process.env.EMAIL_FROM ??
    process.env.SMTP_USER ??
    "Commerce OS <noreply@localhost>"
  );
}

export type SendMailInput = {
  to: string;
  subject: string;
  react: React.ReactElement;
  text?: string;
};

/**
 * Send transactional auth email via Nodemailer + Gmail SMTP.
 * Falls back to structured logs when SMTP is not configured.
 */
export async function sendMail(input: SendMailInput): Promise<void> {
  const html = await render(input.react);
  const text =
    input.text ??
    html
      .replace(/<[^>]+>/g, " ")
      .replace(/\s+/g, " ")
      .trim();

  if (!smtpConfigured()) {
    log.info(
      {
        to: input.to,
        subject: input.subject,
        preview: text.slice(0, 240),
      },
      "Auth email (SMTP unset — logged only)",
    );
    return;
  }

  const transport = createTransport();
  await transport.sendMail({
    from: fromAddress(),
    to: input.to,
    subject: input.subject,
    html,
    text,
  });

  log.info({ to: input.to, subject: input.subject }, "Auth email sent");
}
