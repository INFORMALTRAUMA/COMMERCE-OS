"use client";

import { createAuthClient } from "better-auth/react";
import {
  inferAdditionalFields,
} from "better-auth/client/plugins";

import type { auth } from "@/lib/auth/auth";

/**
 * Browser Better Auth client — sessions via HTTP-only cookies only.
 */
export const authClient = createAuthClient({
  plugins: [inferAdditionalFields<typeof auth>()],
});

export const {
  signIn,
  signUp,
  signOut,
  useSession,
  requestPasswordReset,
  resetPassword,
  changePassword,
  sendVerificationEmail,
} = authClient;
