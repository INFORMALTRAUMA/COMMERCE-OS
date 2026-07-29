import "server-only";

import * as React from "react";

import { sendMail } from "@/lib/auth/emails/mailer";
import { ResetPasswordTemplate } from "@/lib/auth/emails/templates/reset-password";
import { VerifyEmailTemplate } from "@/lib/auth/emails/templates/verify-email";
import { WelcomeEmailTemplate } from "@/lib/auth/emails/templates/welcome";
import { createLogger } from "@/lib/logging";

const log = createLogger("auth.email.send");

type NamedRecipient = {
  to: string;
  name: string;
};

export async function sendVerificationEmail({
  to,
  name,
  url,
}: NamedRecipient & { url: string }) {
  try {
    await sendMail({
      to,
      subject: "Verify your email",
      react: React.createElement(VerifyEmailTemplate, { name, url }),
      text: `Verify your email: ${url}`,
    });
  } catch (error) {
    log.error({ err: error, to }, "Failed to send verification email");
  }
}

export async function sendPasswordResetEmail({
  to,
  name,
  url,
}: NamedRecipient & { url: string }) {
  try {
    await sendMail({
      to,
      subject: "Reset your password",
      react: React.createElement(ResetPasswordTemplate, { name, url }),
      text: `Reset your password: ${url}`,
    });
  } catch (error) {
    log.error({ err: error, to }, "Failed to send password reset email");
  }
}

export async function sendWelcomeEmail({ to, name }: NamedRecipient) {
  try {
    await sendMail({
      to,
      subject: "Welcome",
      react: React.createElement(WelcomeEmailTemplate, { name }),
      text: `Welcome${name ? `, ${name}` : ""}. Your account is ready.`,
    });
  } catch (error) {
    log.error({ err: error, to }, "Failed to send welcome email");
  }
}
