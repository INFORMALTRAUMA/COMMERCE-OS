"use client";

import { Heart, Menu } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import * as React from "react";
import { Suspense } from "react";

import { exploreNavConfig } from "@/config/explore-nav.config";
import { CartNavButton } from "@/features/cart/components";
import type { CategoryTreeNode } from "@/features/catalog/types";
import { AuthControls } from "@/features/identity/components";
import { ChromeIconButton } from "@/features/navigation/components/chrome-icon-button";
import {
  ExploreNav,
} from "@/features/navigation/components/explore-nav";
import { ExplorePanel } from "@/features/navigation/components/explore-panel";
import { usePlan } from "@/features/navigation/components/plan-provider";
import { useExploreMenu } from "@/features/navigation/hooks/use-explore-menu";
import { buildExploreMenu } from "@/features/navigation/lib/build-explore-menu";
import { StorefrontSearch } from "@/features/search/components";
import { cn } from "@/lib/utils";

type StorefrontHeaderProps = {
  brandName: string;
  logoUrl?: string | null;
  departments: CategoryTreeNode[];
};

/**
 * Storefront header — true three-zone chrome.
 *
 * Desktop grid: `1fr auto 1fr`
 * - Left: logo (pinned start)
 * - Center: intents only (optically centred, independent of logo/utilities width)
 * - Right: search · wishlist · bag · account (pinned end)
 *
 * Mega menu is positioned on this chrome container — full container width —
 * never clipped to a nav item.
 */
export function StorefrontHeader({
  brandName,
  logoUrl,
  departments,
}: StorefrontHeaderProps) {
  const pathname = usePathname();
  const { openPlan, open } = usePlan();
  const explore = useExploreMenu({ pathname });
  const focusTriggerRef = React.useRef<(id: string) => void>(() => {});
  const onFocusTriggerReady = React.useCallback(
    (focus: (id: string) => void) => {
      focusTriggerRef.current = focus;
    },
    [],
  );
  const menu = React.useMemo(
    () => buildExploreMenu(departments, exploreNavConfig),
    [departments],
  );

  const wishlistActive =
    pathname === "/wishlist" || pathname.startsWith("/wishlist/");

  const activeIntent =
    menu.intents.find((intent) => intent.id === explore.activeId) ?? null;

  const brand = (
    <Link
      href="/"
      className={cn(
        "flex min-w-0 items-center font-display font-semibold tracking-tight text-text-primary transition-opacity duration-(--dur-move) ease-brand hover:opacity-70 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
        "text-[1.2rem] leading-none lg:text-[1.35rem]",
      )}
    >
      {logoUrl ? (
        <Image
          src={logoUrl}
          alt={brandName}
          width={168}
          height={40}
          className="h-7 w-auto object-contain lg:h-8"
          unoptimized
          priority
        />
      ) : (
        <span className="truncate">{brandName}</span>
      )}
    </Link>
  );

  const utilities = (
    <div
      className="flex shrink-0 items-center gap-0.5"
      role="group"
      aria-label="Account and bag"
    >
      <StorefrontSearch />
      <ChromeIconButton
        label="Wishlist"
        icon={Heart}
        href="/wishlist"
        active={wishlistActive}
        className="hidden sm:inline-flex"
      />
      <CartNavButton />
      <span aria-hidden className="mx-1 hidden h-4 w-px bg-rule sm:block" />
      <AuthControls compact />
    </div>
  );

  return (
    <header className="sticky top-0 z-40 border-b border-rule bg-background/95 supports-backdrop-filter:backdrop-blur-sm">
      {/* Mobile — simple split */}
      <div className="mx-auto flex h-14 w-full max-w-(--chrome-max) items-center justify-between gap-3 px-(--chrome-pad) md:hidden">
        <div className="flex min-w-0 items-center gap-1">
          <ChromeIconButton
            label="Open menu"
            icon={Menu}
            active={open}
            aria-expanded={open}
            aria-haspopup="dialog"
            onClick={() => openPlan("browse")}
          />
          {brand}
        </div>
        {utilities}
      </div>

      {/*
        Desktop — three zones. Equal 1fr columns keep the nav optically centred
        no matter how wide the logo or the utility cluster become.
      */}
      <div
        className="relative mx-auto hidden w-full max-w-(--chrome-max) px-(--chrome-pad) md:block"
        onMouseLeave={() => explore.close()}
      >
        <div className="grid h-16 grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-4">
          <div className="flex min-w-0 items-center justify-self-stretch">
            {brand}
          </div>

          <div className="justify-self-center">
            <Suspense fallback={null}>
              <ExploreNav
                menu={menu}
                activeId={explore.activeId}
                onOpen={explore.open}
                onClose={explore.close}
                onCancelClose={explore.cancelClose}
                onFocusTriggerReady={onFocusTriggerReady}
              />
            </Suspense>
          </div>

          <div className="flex min-w-0 items-center justify-end justify-self-stretch">
            {utilities}
          </div>
        </div>

        {/* Mega menu — spans the chrome container, not a trigger */}
        {activeIntent ? (
          <div
            className="absolute inset-x-0 top-full z-50 overflow-x-hidden"
            onMouseEnter={explore.cancelClose}
            onKeyDown={(event) => {
              if (event.key === "Escape") {
                event.preventDefault();
                explore.close(true);
                focusTriggerRef.current(activeIntent.id);
                return;
              }
              if (
                (event.key === "ArrowDown" || event.key === "ArrowUp") &&
                event.target instanceof HTMLElement
              ) {
                const links = Array.from(
                  event.currentTarget.querySelectorAll<HTMLElement>("a"),
                );
                const index = links.indexOf(event.target);
                if (index < 0) return;
                if (event.key === "ArrowUp" && index === 0) {
                  event.preventDefault();
                  explore.close(true);
                  focusTriggerRef.current(activeIntent.id);
                  return;
                }
                const nextIndex =
                  event.key === "ArrowDown"
                    ? Math.min(index + 1, links.length - 1)
                    : Math.max(index - 1, 0);
                if (nextIndex !== index) {
                  event.preventDefault();
                  links[nextIndex]?.focus();
                }
              }
            }}
            data-explore-panel
          >
            <ExplorePanel
              id={`explore-panel-${activeIntent.id}`}
              intentId={activeIntent.id}
              menu={menu}
              onNavigate={() => explore.close(true)}
              contained
            />
          </div>
        ) : null}
      </div>
    </header>
  );
}
