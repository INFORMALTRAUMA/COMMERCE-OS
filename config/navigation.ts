import type { LucideIcon } from "lucide-react";
import {
  BarChart3,
  Bell,
  Boxes,
  Image as ImageIcon,
  LayoutDashboard,
  Megaphone,
  Menu,
  Package,
  Palette,
  Percent,
  Settings,
  Shield,
  ShoppingBag,
  Sparkles,
  Tags,
} from "lucide-react";

import { appConfig } from "@/config/app.config";

/**
 * Application shell navigation — configuration-first.
 * Labels use business language (UI Context). No product logic.
 *
 * Admin IA: five owner tasks (Today · Products · Orders · Storefront · Settings).
 */

export type ShellNavItem = {
  id: string;
  label: string;
  href: string;
  icon: LucideIcon;
  /** When false, item is visible but not navigable (shell IA only). */
  available: boolean;
};

export type AdminNavGroup = {
  id: string;
  label: string;
  items: ShellNavItem[];
};

const adminBase = appConfig.admin.basePath;

export const adminNavGroups: AdminNavGroup[] = [
  {
    id: "today",
    label: "Today",
    items: [
      {
        id: "store",
        label: "Overview",
        href: adminBase,
        icon: LayoutDashboard,
        available: true,
      },
      {
        id: "analytics",
        label: "Performance",
        href: `${adminBase}/analytics`,
        icon: BarChart3,
        available: true,
      },
    ],
  },
  {
    id: "products",
    label: "Products",
    items: [
      {
        id: "products",
        label: "Catalog",
        href: `${adminBase}/products`,
        icon: Package,
        available: true,
      },
      {
        id: "categories",
        label: "Categories",
        href: `${adminBase}/categories`,
        icon: Tags,
        available: true,
      },
      {
        id: "inventory",
        label: "Stock",
        href: `${adminBase}/inventory`,
        icon: Boxes,
        available: true,
      },
    ],
  },
  {
    id: "orders",
    label: "Orders",
    items: [
      {
        id: "orders",
        label: "Orders",
        href: `${adminBase}/orders`,
        icon: ShoppingBag,
        available: true,
      },
    ],
  },
  {
    id: "storefront",
    label: "Storefront",
    items: [
      {
        id: "marketing",
        label: "Homepage",
        href: `${adminBase}/marketing`,
        icon: Megaphone,
        available: true,
      },
      {
        id: "banners",
        label: "Banners",
        href: `${adminBase}/marketing/banners`,
        icon: ImageIcon,
        available: true,
      },
      {
        id: "spotlight",
        label: "Spotlight",
        href: `${adminBase}/marketing/spotlight`,
        icon: Sparkles,
        available: true,
      },
      {
        id: "navigation",
        label: "Menus",
        href: `${adminBase}/navigation`,
        icon: Menu,
        available: true,
      },
      {
        id: "branding",
        label: "Look & feel",
        href: `${adminBase}/settings/branding`,
        icon: Palette,
        available: true,
      },
    ],
  },
  {
    id: "settings",
    label: "Settings",
    items: [
      {
        id: "promotions",
        label: "Discounts",
        href: `${adminBase}/promotions`,
        icon: Percent,
        available: true,
      },
      {
        id: "roles",
        label: "Team",
        href: `${adminBase}/roles`,
        icon: Shield,
        available: true,
      },
      {
        id: "settings",
        label: "Store",
        href: `${adminBase}/settings`,
        icon: Settings,
        available: true,
      },
      {
        id: "notifications",
        label: "Alerts",
        href: `${adminBase}/notifications`,
        icon: Bell,
        available: true,
      },
    ],
  },
];

/** Flat list for capability filtering and shortcut grids. */
export const adminNavItems: ShellNavItem[] = adminNavGroups.flatMap(
  (group) => group.items,
);

/*
 * Storefront navigation is not configured here. The shopper's routes are the
 * header, the four-item bottom nav, and the Plan, each of which owns its own
 * small, deliberate set of destinations.
 */

export const shellConfig = {
  adminSidebarWidth: "16rem",
  /** Bottom tab bar removed; kept for any legacy references. */
  mobileBottomNavHeight: "0px",
  /**
   * Storefront chrome max width — keep in sync with --chrome-max (1800px).
   * Header and mega-menu content share this so edges align.
   */
  chromeMaxWidthPx: 1800,
} as const;
