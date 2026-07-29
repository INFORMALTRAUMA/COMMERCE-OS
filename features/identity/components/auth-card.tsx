"use client";

import Link from "next/link";

import { appConfig } from "@/config/app.config";
import { cn } from "@/lib/utils";

type AuthCardProps = {
  title: string;
  description?: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
  className?: string;
};

/**
 * Shared centered auth surface for sign-up / forgot / reset.
 * Sign-in uses its own split composition.
 */
export function AuthCard({
  title,
  description,
  children,
  footer,
  className,
}: AuthCardProps) {
  return (
    <div className="relative flex min-h-dvh flex-col items-center justify-center overflow-hidden px-4 py-12">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,color-mix(in_oklab,var(--primary)_6%,transparent),transparent_55%),radial-gradient(ellipse_at_bottom_right,color-mix(in_oklab,var(--text-secondary)_8%,transparent),transparent_50%)] dark:bg-[radial-gradient(ellipse_at_top,rgba(255,255,255,0.05),transparent_55%)]"
      />
      <div
        className={cn(
          "relative z-10 w-full max-w-[420px] animate-in fade-in slide-in-from-bottom-2 rounded-2xl border border-border/70 bg-surface p-8 shadow-[var(--elev-raise)] duration-500",
          className,
        )}
      >
        <div className="mb-8 space-y-2">
          <p className="text-caption font-medium tracking-[0.14em] text-text-secondary uppercase">
            {appConfig.name}
          </p>
          <h1 className="text-page-title font-semibold tracking-tight text-text-primary">
            {title}
          </h1>
          {description ? (
            <p className="text-body text-text-secondary">{description}</p>
          ) : null}
        </div>
        {children}
        {footer ? (
          <div className="mt-8 border-t border-border/80 pt-6 text-center text-body text-text-secondary">
            {footer}
          </div>
        ) : null}
      </div>
    </div>
  );
}

export function AuthLegalNote() {
  return (
    <p className="text-caption text-text-secondary">
      By continuing you agree to our{" "}
      <Link
        href="/terms"
        className="underline decoration-border underline-offset-4 transition-colors hover:text-text-primary"
      >
        Terms
      </Link>{" "}
      and{" "}
      <Link
        href="/privacy"
        className="underline decoration-border underline-offset-4 transition-colors hover:text-text-primary"
      >
        Privacy Policy
      </Link>
      .
    </p>
  );
}
