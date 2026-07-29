"use client";

import { Check } from "lucide-react";
import Link from "next/link";

import { Button } from "@/components/ui/button";
import { appConfig } from "@/config/app.config";
import { useSession } from "@/lib/auth/client";

/**
 * Soft account offer after a guest looks up an order.
 */
export function GuestTrackAccountOffer({ email }: { email: string }) {
  const { data: session } = useSession();

  if (session?.user) {
    return null;
  }

  const signUpHref = `${appConfig.auth.signUpUrl}?callbackUrl=${encodeURIComponent("/account/orders")}&email=${encodeURIComponent(email)}`;

  return (
    <aside className="rounded-2xl border border-border bg-surface p-5 sm:p-6">
      <h3 className="text-card-title font-semibold tracking-tight text-text-primary">
        Want easier order tracking?
      </h3>
      <p className="mt-1.5 text-caption text-text-secondary">
        Optional. Save an account and we&apos;ll keep your orders in one place —
        no order number to hunt for next time.
      </p>
      <ul className="mt-3 space-y-1.5">
        {[
          "Connect this order automatically",
          "See delivery updates in your account",
          "Skip re-entering details later",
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
      <div className="mt-4 flex flex-col gap-2 sm:flex-row">
        <Button asChild className="min-h-11 rounded-xl">
          <Link href={signUpHref}>Create free account</Link>
        </Button>
        <Button asChild variant="ghost" className="min-h-11 rounded-xl">
          <Link href="/products">Keep shopping</Link>
        </Button>
      </div>
    </aside>
  );
}
