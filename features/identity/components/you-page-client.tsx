"use client";

import Link from "next/link";

import { Button } from "@/components/ui/button";
import { appConfig } from "@/config/app.config";
import { useSession } from "@/lib/auth/client";

/**
 * Mobile / soft account landing — never forces login to browse.
 */
export function YouPageClient() {
  const { data: session, isPending } = useSession();

  if (isPending) {
    return (
      <div className="mx-auto w-full max-w-lg space-y-3 px-4 py-12">
        <div className="h-8 w-40 animate-pulse rounded-lg bg-surface-muted" />
        <div className="h-24 animate-pulse rounded-2xl bg-surface-muted" />
      </div>
    );
  }

  if (session?.user) {
    return (
      <main className="mx-auto flex w-full max-w-lg flex-1 flex-col gap-6 px-4 py-12">
        <header className="space-y-1">
          <p className="text-caption tracking-[0.12em] text-text-secondary uppercase">
            Account
          </p>
          <h1 className="text-page-title font-semibold tracking-tight text-text-primary">
            {session.user.name || "Welcome back"}
          </h1>
        </header>
        <div className="flex flex-col gap-2">
          <Button asChild className="min-h-12 justify-start rounded-xl">
            <Link href="/account">Open account</Link>
          </Button>
          <Button
            asChild
            variant="outline"
            className="min-h-12 justify-start rounded-xl"
          >
            <Link href="/account/orders">Orders</Link>
          </Button>
          <Button
            asChild
            variant="outline"
            className="min-h-12 justify-start rounded-xl"
          >
            <Link href="/wishlist">Wishlist</Link>
          </Button>
        </div>
      </main>
    );
  }

  return (
    <main className="mx-auto flex w-full max-w-lg flex-1 flex-col gap-6 px-4 py-12">
      <header className="space-y-2">
        <p className="text-caption tracking-[0.12em] text-text-secondary uppercase">
          You
        </p>
        <h1 className="text-page-title font-semibold tracking-tight text-text-primary">
          Shop freely
        </h1>
        <p className="text-body text-text-secondary">
          An account is optional. Browse, bag, and buy as a guest — sign in only
          when it helps.
        </p>
      </header>

      <div className="flex flex-col gap-2">
        <Button asChild className="min-h-12 justify-start rounded-xl">
          <Link href={appConfig.auth.signInUrl}>Sign in</Link>
        </Button>
        <Button
          asChild
          variant="outline"
          className="min-h-12 justify-start rounded-xl"
        >
          <Link href={appConfig.auth.signUpUrl}>Save time next time</Link>
        </Button>
        <Button
          asChild
          variant="outline"
          className="min-h-12 justify-start rounded-xl"
        >
          <Link href="/track">Track an order</Link>
        </Button>
        <Button
          asChild
          variant="ghost"
          className="min-h-12 justify-start rounded-xl"
        >
          <Link href="/wishlist">Wishlist</Link>
        </Button>
      </div>
    </main>
  );
}
