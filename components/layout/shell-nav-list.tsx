"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { Icon } from "@/components/ui/icon";
import { cn } from "@/lib/utils";
import type { AdminNavGroup, ShellNavItem } from "@/config/navigation";

type ShellNavListProps = {
  items?: ShellNavItem[];
  groups?: AdminNavGroup[];
  onNavigate?: () => void;
  orientation?: "vertical" | "horizontal";
};

function pathMatches(pathname: string, href: string) {
  if (href === "/") {
    return pathname === "/";
  }
  if (href === "/admin") {
    return pathname === "/admin";
  }
  return pathname === href || pathname.startsWith(`${href}/`);
}

/** Longest matching href wins — avoids /admin/settings lighting up on branding. */
function resolveActiveHref(pathname: string, items: ShellNavItem[]) {
  let best: string | null = null;
  for (const item of items) {
    if (!item.available) continue;
    if (!pathMatches(pathname, item.href)) continue;
    if (!best || item.href.length > best.length) {
      best = item.href;
    }
  }
  return best;
}

/**
 * Shared shell navigation list — presentational only.
 * Prefer `groups` in admin; flat `items` remains for simple lists.
 */
export function ShellNavList({
  items,
  groups,
  onNavigate,
  orientation = "vertical",
}: ShellNavListProps) {
  const pathname = usePathname();
  const isVertical = orientation === "vertical";
  const flatItems = groups?.flatMap((group) => group.items) ?? items ?? [];
  const activeHref = resolveActiveHref(pathname, flatItems);

  if (groups && isVertical) {
    return (
      <div className="flex flex-col gap-5">
        {groups.map((group) => (
          <div key={group.id} className="space-y-1">
            <p className="px-3 text-caption font-medium tracking-wide text-text-secondary uppercase">
              {group.label}
            </p>
            <ul className="flex flex-col gap-1">
              {group.items.map((item) => (
                <NavItem
                  key={item.id}
                  item={item}
                  active={activeHref === item.href}
                  isVertical
                  onNavigate={onNavigate}
                />
              ))}
            </ul>
          </div>
        ))}
      </div>
    );
  }

  return (
    <ul
      className={cn(
        "flex gap-1",
        isVertical ? "flex-col" : "flex-row items-stretch justify-around",
      )}
    >
      {flatItems.map((item) => (
        <NavItem
          key={item.id}
          item={item}
          active={activeHref === item.href}
          isVertical={isVertical}
          onNavigate={onNavigate}
        />
      ))}
    </ul>
  );
}

function NavItem({
  item,
  active,
  isVertical,
  onNavigate,
}: {
  item: ShellNavItem;
  active: boolean;
  isVertical: boolean;
  onNavigate?: () => void;
}) {
  const className = cn(
    "inline-flex min-h-11 items-center gap-3 rounded-lg px-3 text-caption font-medium transition-colors",
    isVertical
      ? "w-full justify-start"
      : "flex-1 flex-col justify-center gap-1 px-2 text-small",
    item.available
      ? active
        ? "bg-surface-muted text-text-primary"
        : "text-text-secondary hover:bg-surface-muted hover:text-text-primary"
      : "cursor-not-allowed text-text-secondary/50",
  );

  if (!item.available) {
    return (
      <li>
        <span className={className} title="Coming soon" aria-disabled="true">
          <Icon icon={item.icon} size={isVertical ? "md" : "sm"} />
          <span>{item.label}</span>
        </span>
      </li>
    );
  }

  return (
    <li>
      <Link
        href={item.href}
        className={className}
        aria-current={active ? "page" : undefined}
        onClick={onNavigate}
      >
        <Icon icon={item.icon} size={isVertical ? "md" : "sm"} />
        <span>{item.label}</span>
      </Link>
    </li>
  );
}
