"use client";

import { Handbag, LayoutGrid, Search, UserRound } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

import { shellConfig } from "@/config/navigation";
import { useCart } from "@/features/cart/components/cart-provider";
import { usePlan } from "@/features/navigation/components/plan-provider";
import { cn } from "@/lib/utils";

/**
 * Storefront bottom navigation — four fixed items, thumb-first.
 *
 * Shop opens the department map. The header hamburger opens the same Plan
 * in browse (accordion) mode so the two entry points stay complementary.
 */
export function StorefrontBottomNav() {
  const pathname = usePathname();
  const { itemCount, isReady } = useCart();
  const { openPlan, open, mode } = usePlan();

  const bagCount = isReady ? itemCount : 0;
  const shopActive = open && mode === "map";

  return (
    <nav
      aria-label="Storefront"
      className="fixed inset-x-0 bottom-0 z-30 border-t border-rule bg-background pb-[env(safe-area-inset-bottom,0px)] md:hidden"
      style={{ minHeight: shellConfig.mobileBottomNavHeight }}
    >
      <ul className="mx-auto flex h-16 max-w-lg items-stretch justify-around px-1">
        <li className="flex-1">
          <button
            type="button"
            onClick={() => openPlan("map")}
            className={itemClass(shopActive)}
            aria-label="Shop departments"
            aria-expanded={shopActive}
          >
            <LayoutGrid
              className={cn(
                "size-6 transition-transform duration-(--dur-move) ease-brand",
                shopActive && "scale-105",
              )}
              strokeWidth={shopActive ? 2 : 1.5}
              aria-hidden
            />
            <span>Shop</span>
            <span
              aria-hidden
              className={cn(
                "absolute inset-x-6 bottom-1 h-px origin-center bg-text-primary transition-transform duration-(--dur-move) ease-brand",
                shopActive ? "scale-x-100" : "scale-x-0",
              )}
            />
          </button>
        </li>
        <li className="flex-1">
          <Link
            href="/search"
            aria-current={isActive(pathname, "/search") ? "page" : undefined}
            className={itemClass(isActive(pathname, "/search"))}
          >
            <Search
              className="size-6 transition-transform duration-(--dur-move) ease-brand group-hover/nav:scale-105"
              strokeWidth={isActive(pathname, "/search") ? 2 : 1.5}
              aria-hidden
            />
            <span>Find</span>
            <ActiveRule active={isActive(pathname, "/search")} />
          </Link>
        </li>
        <li className="flex-1">
          <Link
            href="/cart"
            aria-current={isActive(pathname, "/cart") ? "page" : undefined}
            aria-label={bagCount > 0 ? `Bag, ${bagCount} items` : "Bag, empty"}
            className={itemClass(isActive(pathname, "/cart"))}
          >
            <span className="relative inline-flex items-center gap-1">
              <Handbag
                className="size-6 transition-transform duration-(--dur-move) ease-brand"
                strokeWidth={isActive(pathname, "/cart") ? 2 : 1.5}
                aria-hidden
              />
              {bagCount > 0 ? (
                <span
                  className="text-[0.65rem] font-medium text-text-primary tabular-nums"
                  data-numeric
                >
                  {bagCount > 99 ? "99+" : bagCount}
                </span>
              ) : null}
            </span>
            <span>Bag</span>
            <ActiveRule active={isActive(pathname, "/cart")} />
          </Link>
        </li>
        <li className="flex-1">
          <Link
            href="/you"
            aria-current={isActive(pathname, "/you") || isActive(pathname, "/account") ? "page" : undefined}
            className={itemClass(isActive(pathname, "/you") || isActive(pathname, "/account"))}
          >
            <UserRound
              className="size-6 transition-transform duration-(--dur-move) ease-brand"
              strokeWidth={
                isActive(pathname, "/you") || isActive(pathname, "/account")
                  ? 2
                  : 1.5
              }
              aria-hidden
            />
            <span>You</span>
            <ActiveRule
              active={
                isActive(pathname, "/you") || isActive(pathname, "/account")
              }
            />
          </Link>
        </li>
      </ul>
    </nav>
  );
}

function ActiveRule({ active }: { active: boolean }) {
  return (
    <span
      aria-hidden
      className={cn(
        "absolute inset-x-6 bottom-1 h-px origin-center bg-text-primary transition-transform duration-(--dur-move) ease-brand",
        active ? "scale-x-100" : "scale-x-0 group-hover/nav:scale-x-100",
      )}
    />
  );
}

function isActive(pathname: string, href: string) {
  return pathname === href || pathname.startsWith(`${href}/`);
}

function itemClass(active: boolean) {
  return cn(
    "group/nav relative inline-flex h-full w-full cursor-pointer flex-col items-center justify-center gap-1 text-small font-medium transition-colors duration-(--dur-move) ease-brand focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
    active
      ? "text-text-primary"
      : "text-text-secondary hover:text-text-primary",
  );
}
