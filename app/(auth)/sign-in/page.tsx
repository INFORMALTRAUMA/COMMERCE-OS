import type { Metadata } from "next";
import { Suspense } from "react";

import { SignInForm } from "@/features/identity/components/sign-in-form";

export const metadata: Metadata = {
  title: "Sign in",
};

function SignInFallback() {
  return (
    <div className="grid min-h-dvh lg:grid-cols-2">
      <div className="hidden bg-text-primary lg:block" aria-hidden />
      <div className="flex items-center justify-center px-5 py-10">
        <div className="w-full max-w-[440px] space-y-6">
          <div className="h-9 w-48 animate-pulse rounded-lg bg-surface-muted" />
          <div className="h-5 w-40 animate-pulse rounded-lg bg-surface-muted" />
          <div className="h-12 animate-pulse rounded-xl bg-surface-muted" />
          <div className="h-12 animate-pulse rounded-xl bg-surface-muted" />
          <div className="h-12 animate-pulse rounded-xl bg-surface-muted" />
          <div className="h-12 animate-pulse rounded-xl bg-text-primary/15" />
        </div>
      </div>
    </div>
  );
}

export default function SignInPage() {
  return (
    <Suspense fallback={<SignInFallback />}>
      <SignInForm />
    </Suspense>
  );
}
