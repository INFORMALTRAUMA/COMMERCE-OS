"use client";

import { Heart, LogOut } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSyncExternalStore } from "react";

import {
  readWishlistIds,
  subscribeWishlist,
} from "@/features/storefront/lib/wishlist-storage";
import { signOut } from "@/lib/auth/client";
import { cn } from "@/lib/utils";

type AccountDashboardActionsProps = {
  className?: string;
};

export function AccountDashboardActions({
  className,
}: AccountDashboardActionsProps) {
  const router = useRouter();
  const wishlistCount = useSyncExternalStore(
    subscribeWishlist,
    () => readWishlistIds().length,
    () => 0,
  );

  return (
    <div className={cn("grid gap-1.5 sm:grid-cols-2", className)}>
      <Link
        href="/wishlist"
        className="group border-rule bg-background ease-brand hover:border-text-primary focus-visible:ring-ring rounded-md border px-2.5 py-2 transition-colors duration-(--dur-tap) focus-visible:ring-2 focus-visible:outline-none"
      >
        <span className="flex items-center justify-between gap-2">
          <span className="flex items-center gap-2">
            <span className="bg-surface-muted text-text-primary flex size-7 items-center justify-center rounded-full">
              <Heart className="size-3.5" strokeWidth={1.5} aria-hidden />
            </span>
            <span>
              <span className="text-text-primary block text-xs font-semibold tracking-tight">
                Wishlist
              </span>
              <span className="text-text-secondary text-[0.6875rem]">
                {wishlistCount === 0
                  ? "Saved pieces"
                  : `${wishlistCount} ${wishlistCount === 1 ? "item" : "items"}`}
              </span>
            </span>
          </span>
          <span className="text-text-secondary group-hover:text-text-primary text-[0.6875rem] transition-colors">
            View
          </span>
        </span>
      </Link>

      <button
        type="button"
        className="group border-rule bg-background ease-brand hover:border-text-primary focus-visible:ring-ring rounded-md border px-2.5 py-2 text-left transition-colors duration-(--dur-tap) focus-visible:ring-2 focus-visible:outline-none"
        onClick={() => {
          void signOut({
            fetchOptions: {
              onSuccess: () => {
                router.push("/");
                router.refresh();
              },
            },
          });
        }}
      >
        <span className="flex items-center justify-between gap-2">
          <span className="flex items-center gap-2">
            <span className="bg-surface-muted text-text-primary flex size-7 items-center justify-center rounded-full">
              <LogOut className="size-3.5" strokeWidth={1.5} aria-hidden />
            </span>
            <span>
              <span className="text-text-primary block text-xs font-semibold tracking-tight">
                Sign out
              </span>
              <span className="text-text-secondary text-[0.6875rem]">
                Leave this device
              </span>
            </span>
          </span>
          <span className="text-text-secondary group-hover:text-text-primary text-[0.6875rem] transition-colors">
            Exit
          </span>
        </span>
      </button>
    </div>
  );
}
