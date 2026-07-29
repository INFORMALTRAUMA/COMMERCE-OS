import type { Metadata } from "next";
import { Suspense } from "react";

import { ResetPasswordForm } from "@/features/identity/components/reset-password-form";

export const metadata: Metadata = {
  title: "Reset password",
};

export default function ResetPasswordPage() {
  return (
    <Suspense
      fallback={
        <div className="h-[24rem] animate-pulse rounded-2xl bg-surface-muted" />
      }
    >
      <ResetPasswordForm />
    </Suspense>
  );
}
