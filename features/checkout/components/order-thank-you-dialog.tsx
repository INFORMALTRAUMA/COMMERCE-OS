"use client";

import { Check } from "lucide-react";
import Link from "next/link";
import * as React from "react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { appConfig } from "@/config/app.config";

type OrderThankYouDialogProps = {
  open: boolean;
  email: string;
  orderNumber: string;
  isGuest: boolean;
  onContinue: () => void;
  /** Auto-redirect only for signed-in shoppers. Guests choose. */
  redirectAfterMs?: number;
};

/**
 * Post-order thank-you. Guests get a soft “save time next time” offer — never mandatory.
 */
export function OrderThankYouDialog({
  open,
  email,
  orderNumber,
  isGuest,
  onContinue,
  redirectAfterMs = 4200,
}: OrderThankYouDialogProps) {
  React.useEffect(() => {
    if (!open || isGuest) return;
    const timer = window.setTimeout(() => {
      onContinue();
    }, redirectAfterMs);
    return () => window.clearTimeout(timer);
  }, [open, onContinue, redirectAfterMs, isGuest]);

  const signUpHref = `${appConfig.auth.signUpUrl}?callbackUrl=${encodeURIComponent("/account/orders")}&email=${encodeURIComponent(email)}`;

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!next) onContinue();
      }}
    >
      <DialogContent
        showCloseButton={false}
        className="max-w-md gap-0 overflow-hidden rounded-2xl border border-border bg-surface p-0 shadow-[var(--elev-raise)] ring-0 sm:max-w-md"
        onPointerDownOutside={(event) => {
          if (isGuest) event.preventDefault();
        }}
        onEscapeKeyDown={(event) => {
          if (isGuest) event.preventDefault();
        }}
      >
        <div className="border-b border-border px-5 py-5 sm:px-6">
          <p className="text-[0.5625rem] font-medium tracking-[0.12em] text-text-secondary uppercase">
            Order confirmed
          </p>
          <DialogTitle className="mt-1.5 text-[1.25rem] font-semibold tracking-tight text-text-primary">
            Thank you for your order
          </DialogTitle>
          <DialogDescription className="mt-2 text-caption leading-relaxed text-text-secondary">
            Your purchase{" "}
            <span className="font-medium text-text-primary" data-numeric>
              {orderNumber}
            </span>{" "}
            is confirmed. We&apos;ll send details to{" "}
            <span className="font-medium text-text-primary">{email}</span>.
          </DialogDescription>
        </div>

        {isGuest ? (
          <div className="space-y-4 px-5 py-5 sm:px-6">
            <div className="space-y-1">
              <p className="text-caption font-medium text-text-primary">
                Want future shopping to feel easier?
              </p>
              <p className="text-caption text-text-secondary">
                Optional — we can link this order when you save an account.
              </p>
            </div>
            <ul className="space-y-1.5">
              {[
                "We'll connect this order automatically",
                "Track deliveries in one place",
                "Save your address for next time",
                "Reorder in fewer taps",
              ].map((item) => (
                <li
                  key={item}
                  className="flex items-start gap-2 text-caption text-text-secondary"
                >
                  <Check
                    className="mt-0.5 size-3.5 shrink-0 text-text-primary"
                    aria-hidden
                  />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
            <div className="flex flex-col gap-2 sm:flex-row">
              <Button asChild className="min-h-11 flex-1 rounded-xl">
                <Link href={signUpHref}>Create free account</Link>
              </Button>
              <Button
                type="button"
                variant="outline"
                className="min-h-11 flex-1 rounded-xl"
                onClick={onContinue}
              >
                Not now
              </Button>
            </div>
            <p className="text-center text-[0.6875rem] text-text-secondary">
              <Link
                href={`/track`}
                className="underline underline-offset-2 hover:text-text-primary"
              >
                Track with order number + email
              </Link>
            </p>
          </div>
        ) : (
          <div className="flex items-center justify-between gap-3 px-5 py-3">
            <p className="text-[0.625rem] tracking-[0.04em] text-text-secondary uppercase">
              Returning to store
            </p>
            <Button
              type="button"
              className="h-8 rounded-xl px-3 text-caption"
              onClick={onContinue}
            >
              Continue
            </Button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
