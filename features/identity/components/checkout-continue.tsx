"use client";

import {
  Check,
  Lock,
  Shield,
  ShoppingBag,
  UserPlus,
  UserRound,
  type LucideIcon,
} from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";

import { Button } from "@/components/ui/button";
import { appConfig } from "@/config/app.config";
import { cn } from "@/lib/utils";

type CheckoutContinueProps = {
  /** Where to send guests after they choose an identity path. */
  checkoutHref?: string;
};

const STEPS = ["Cart", "Account", "Delivery", "Payment"] as const;

const TRUST = [
  { label: "Secure Checkout", icon: Lock },
  { label: "256-bit Encryption", icon: Shield },
  { label: "Guest Checkout Available", icon: ShoppingBag },
  { label: "No Hidden Fees", icon: Check },
] as const;

/**
 * Soft identity choice before checkout — guest-first, conversion-focused cards.
 */
export function CheckoutContinue({
  checkoutHref = "/checkout?as=guest",
}: CheckoutContinueProps) {
  const signInHref = `${appConfig.auth.signInUrl}?callbackUrl=${encodeURIComponent("/checkout")}`;
  const signUpHref = `${appConfig.auth.signUpUrl}?callbackUrl=${encodeURIComponent("/checkout")}`;

  return (
    <main className="mx-auto flex w-full max-w-(--content-max) flex-1 flex-col px-(--content-pad) pt-3 pb-10">
      <header className="space-y-4">
        <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
          <h1 className="text-[clamp(1.375rem,2.5vw,1.75rem)] font-semibold tracking-[-0.03em] text-text-primary">
            Continue to checkout
          </h1>
          <p className="text-[0.5625rem] tracking-[0.1em] text-text-secondary uppercase">
            Account optional
          </p>
        </div>

        <CheckoutProgress active="Account" />

        <p className="max-w-xl text-[0.875rem] leading-relaxed text-text-secondary">
          No account required. Create one only if it makes your shopping easier.
        </p>
      </header>

      <div className="mt-8 grid gap-4 md:grid-cols-3 md:gap-5">
        <ChoiceCard
          recommended
          icon={ShoppingBag}
          title="Continue as guest"
          points={[
            "Fast checkout",
            "No account required",
            "Track using email",
          ]}
          action={
            <Button
              asChild
              className="h-11 w-full rounded-xl text-caption font-medium transition-[transform,box-shadow] duration-300 ease-brand hover:-translate-y-0.5 hover:shadow-[0_12px_28px_-14px_rgb(28_25_23/0.45)]"
            >
              <Link href={checkoutHref}>Continue</Link>
            </Button>
          }
        />
        <ChoiceCard
          icon={UserRound}
          title="Sign in"
          points={["Saved addresses", "Wishlist", "Previous orders"]}
          action={
            <Button
              asChild
              variant="outline"
              className="h-11 w-full rounded-xl text-caption font-medium transition-[transform,background-color,border-color] duration-300 ease-brand hover:-translate-y-0.5"
            >
              <Link href={signInHref}>Sign in</Link>
            </Button>
          }
        />
        <ChoiceCard
          icon={UserPlus}
          title="Create account"
          points={[
            "Rewards",
            "Faster future checkout",
            "Save favourites",
          ]}
          action={
            <Button
              asChild
              variant="outline"
              className="h-11 w-full rounded-xl text-caption font-medium transition-[transform,background-color,border-color] duration-300 ease-brand hover:-translate-y-0.5"
            >
              <Link href={signUpHref}>Create account</Link>
            </Button>
          }
        />
      </div>

      <ul
        className="mt-10 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 border-t border-rule pt-5"
        aria-label="Checkout trust"
      >
        {TRUST.map(({ label, icon: Icon }) => (
          <li
            key={label}
            className="flex items-center gap-1.5 text-[0.6875rem] text-text-secondary"
          >
            <Icon className="size-3.5 opacity-70" strokeWidth={1.5} aria-hidden />
            {label}
          </li>
        ))}
      </ul>
    </main>
  );
}

function CheckoutProgress({ active }: { active: (typeof STEPS)[number] }) {
  const activeIndex = STEPS.indexOf(active);

  return (
    <nav aria-label="Checkout progress">
      <ol className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[0.6875rem] tracking-wide">
        {STEPS.map((step, index) => {
          const isActive = index === activeIndex;
          const isPast = index < activeIndex;
          return (
            <li key={step} className="flex items-center gap-2">
              {index > 0 ? (
                <span
                  className="text-text-secondary/40"
                  aria-hidden
                >
                  →
                </span>
              ) : null}
              <span
                className={cn(
                  "transition-colors duration-300",
                  isActive
                    ? "font-medium text-text-primary"
                    : isPast
                      ? "text-text-secondary"
                      : "text-text-secondary/55",
                )}
                aria-current={isActive ? "step" : undefined}
              >
                {step}
              </span>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

function ChoiceCard({
  icon: Icon,
  title,
  points,
  action,
  recommended = false,
}: {
  icon: LucideIcon;
  title: string;
  points: string[];
  action: ReactNode;
  recommended?: boolean;
}) {
  return (
    <section
      className={cn(
        "group flex flex-col rounded-2xl border p-5 transition-[transform,box-shadow,border-color,background-color] duration-300 ease-brand",
        "hover:-translate-y-0.5",
        recommended
          ? "border-text-primary/15 bg-surface-muted/70 shadow-[0_1px_0_rgb(28_25_23/0.04)] hover:border-text-primary/25 hover:shadow-[0_16px_40px_-28px_rgb(28_25_23/0.28)]"
          : "border-border bg-surface hover:border-border hover:bg-surface-muted/40 hover:shadow-[0_14px_36px_-28px_rgb(28_25_23/0.22)]",
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <span
          className={cn(
            "inline-flex size-10 items-center justify-center rounded-xl border transition-colors duration-300",
            recommended
              ? "border-text-primary/15 bg-background text-text-primary"
              : "border-border bg-surface-muted/50 text-text-primary group-hover:bg-background",
          )}
        >
          <Icon className="size-4" strokeWidth={1.5} aria-hidden />
        </span>
        {recommended ? (
          <span className="rounded-full border border-text-primary/10 bg-background px-2 py-0.5 text-[0.5625rem] font-medium tracking-[0.08em] text-text-secondary uppercase">
            Recommended
          </span>
        ) : null}
      </div>

      <h2 className="mt-4 text-[1.0625rem] font-semibold tracking-tight text-text-primary">
        {title}
      </h2>

      <ul className="mt-3 flex flex-1 flex-col gap-2">
        {points.map((point) => (
          <li
            key={point}
            className="flex items-start gap-2 text-[0.8125rem] leading-snug text-text-secondary"
          >
            <Check
              className="mt-0.5 size-3.5 shrink-0 text-text-primary/70"
              strokeWidth={1.75}
              aria-hidden
            />
            <span>{point}</span>
          </li>
        ))}
      </ul>

      <div className="mt-6">{action}</div>
    </section>
  );
}
