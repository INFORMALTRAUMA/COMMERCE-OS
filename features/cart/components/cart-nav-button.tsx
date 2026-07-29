"use client";

import { Handbag } from "lucide-react";
import { usePathname } from "next/navigation";

import { useCart } from "@/features/cart/components/cart-provider";
import { ChromeIconButton } from "@/features/navigation/components/chrome-icon-button";
import { cn } from "@/lib/utils";

/**
 * Header bag — line icon with an integrated count, not a floating badge.
 */
export function CartNavButton({ className }: { className?: string }) {
  const { itemCount, isReady } = useCart();
  const pathname = usePathname();
  const active = pathname === "/cart" || pathname.startsWith("/cart/");
  const count = isReady ? itemCount : 0;

  return (
    <ChromeIconButton
      label={count > 0 ? `Bag, ${count} items` : "Bag, empty"}
      icon={Handbag}
      href="/cart"
      active={active}
      className={className}
      mark={
        count > 0 ? (
          <span
            className={cn(
              "min-w-[0.75rem] text-[0.6875rem] leading-none font-medium tracking-tight text-text-primary tabular-nums",
            )}
            data-numeric
            aria-hidden
          >
            {count > 99 ? "99+" : count}
          </span>
        ) : null
      }
    />
  );
}
