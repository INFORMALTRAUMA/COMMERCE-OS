"use client";

import { UserRound } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import { appConfig } from "@/config/app.config";
import { useSession, signOut } from "@/lib/auth/client";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

/**
 * Header account — soft menu for guests; destinations for signed-in shoppers.
 *
 * Session UI is deferred until after mount so cookie-backed `useSession()`
 * cannot diverge between SSR HTML and the first client render.
 */
export function AuthControls({
  compact = false,
}: {
  compact?: boolean;
}) {
  const pathname = usePathname();
  const accountActive =
    pathname === "/account" ||
    pathname.startsWith("/account/") ||
    pathname === "/you" ||
    pathname.startsWith("/you/");

  if (!compact) {
    return <LegacyAuthControls />;
  }

  return <ChromeAuthControls active={accountActive} />;
}

function useAuthUiReady() {
  const [mounted, setMounted] = useState(false);
  const { data: session, isPending } = useSession();

  useEffect(() => {
    setMounted(true);
  }, []);

  return {
    ready: mounted && !isPending,
    session,
  };
}

function ChromeAuthControls({ active }: { active: boolean }) {
  const { ready, session } = useAuthUiReady();
  const router = useRouter();

  if (!ready) {
    return (
      <span
        className="inline-flex size-10 items-center justify-center"
        aria-hidden
      >
        <span className="size-7 animate-pulse rounded-full bg-surface-muted" />
      </span>
    );
  }

  if (!session?.user) {
    return <GuestAccountMenu active={active} />;
  }

  return (
    <UserMenu
      compact
      name={session.user.name}
      image={session.user.image}
      onSignOut={async () => {
        await signOut();
        router.push("/");
        router.refresh();
      }}
    />
  );
}

function LegacyAuthControls() {
  const { ready, session } = useAuthUiReady();
  const router = useRouter();

  if (!ready) {
    return (
      <div
        className="h-9 w-24 animate-pulse rounded-lg bg-surface-muted"
        aria-hidden
      />
    );
  }

  if (!session?.user) {
    return <GuestAccountMenu />;
  }

  return (
    <div className="flex items-center gap-1">
      <Link href={appConfig.auth.accountUrl} className="sr-only">
        Account
      </Link>
      <UserMenu
        name={session.user.name}
        image={session.user.image}
        onSignOut={async () => {
          await signOut();
          router.push("/");
          router.refresh();
        }}
      />
    </div>
  );
}

function GuestAccountMenu({ active = false }: { active?: boolean }) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          className="inline-flex size-10 items-center justify-center rounded-full text-text-primary transition-colors duration-(--dur-tap) hover:bg-nav-hover focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none data-[state=open]:bg-nav-hover"
          aria-label="Account"
          data-active={active || undefined}
        >
          <UserRound className="size-5" strokeWidth={active ? 2 : 1.5} />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="min-w-48">
        <DropdownMenuItem asChild>
          <Link href={appConfig.auth.signInUrl}>Sign in</Link>
        </DropdownMenuItem>
        <DropdownMenuItem asChild>
          <Link href={appConfig.auth.signUpUrl}>Save time next time</Link>
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem asChild>
          <Link href="/track">Orders</Link>
        </DropdownMenuItem>
        <DropdownMenuItem asChild>
          <Link href="/wishlist">Wishlist</Link>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function UserMenu({
  name,
  image,
  onSignOut,
  compact = false,
}: {
  name: string;
  image?: string | null;
  onSignOut: () => void | Promise<void>;
  compact?: boolean;
}) {
  const initials = name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          className={
            compact
              ? "inline-flex size-10 items-center justify-center rounded-full focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
              : "inline-flex size-9 items-center justify-center rounded-full focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
          }
          aria-label="Account menu"
        >
          {image ? (
            <Image
              src={image}
              alt=""
              width={28}
              height={28}
              className="size-7 rounded-full object-cover"
              unoptimized
            />
          ) : (
            <span className="inline-flex size-7 items-center justify-center rounded-full bg-surface-muted text-caption font-medium text-text-primary">
              {initials || "U"}
            </span>
          )}
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="min-w-44">
        <DropdownMenuItem asChild>
          <Link href="/account">Account</Link>
        </DropdownMenuItem>
        <DropdownMenuItem asChild>
          <Link href="/account/orders">Orders</Link>
        </DropdownMenuItem>
        <DropdownMenuItem asChild>
          <Link href="/wishlist">Wishlist</Link>
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem
          onSelect={(event) => {
            event.preventDefault();
            void onSignOut();
          }}
        >
          Sign out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
