import type {
  NavigationItemView,
  NavigationPlacement,
} from "@/features/navigation/types";

export function placementLabel(placement: NavigationPlacement): string {
  switch (placement) {
    case "HEADER":
      return "Header";
    case "FOOTER":
      return "Footer";
    case "MOBILE":
      return "Mobile";
    default:
      return placement;
  }
}

export const DEFAULT_ICON_KEYS = [
  "home",
  "store",
  "shopping-cart",
  "tags",
  "truck",
  "user-round",
  "package",
  "search",
  "heart",
  "info",
] as const;

type FlatItem = {
  id: string;
  parentId: string | null;
  label: string;
  href: string;
  sortOrder: number;
  visible: boolean;
  openInNewTab: boolean;
  iconKey: string | null;
  updatedAt: Date;
};

export function buildNavTree(flat: FlatItem[]): NavigationItemView[] {
  const byParent = new Map<string | null, FlatItem[]>();
  for (const item of flat) {
    const key = item.parentId;
    const list = byParent.get(key) ?? [];
    list.push(item);
    byParent.set(key, list);
  }

  function mapChildren(parentId: string | null): NavigationItemView[] {
    const siblings = [...(byParent.get(parentId) ?? [])].sort(
      (a, b) => a.sortOrder - b.sortOrder,
    );
    return siblings.map((item) => ({
      id: item.id,
      parentId: item.parentId,
      label: item.label,
      href: item.href,
      sortOrder: item.sortOrder,
      visible: item.visible,
      openInNewTab: item.openInNewTab,
      iconKey: item.iconKey,
      children: mapChildren(item.id),
      updatedAt: item.updatedAt.toISOString(),
    }));
  }

  return mapChildren(null);
}

/** Visible tree for storefront / preview. */
export function filterVisibleTree(
  items: NavigationItemView[],
): NavigationItemView[] {
  return items
    .filter((item) => item.visible)
    .map((item) => ({
      ...item,
      children: filterVisibleTree(item.children),
    }));
}

export function flattenTree(
  items: NavigationItemView[],
): Omit<NavigationItemView, "children">[] {
  const result: Omit<NavigationItemView, "children">[] = [];
  function walk(nodes: NavigationItemView[]) {
    for (const node of nodes) {
      const { children, ...rest } = node;
      result.push(rest);
      walk(children);
    }
  }
  walk(items);
  return result;
}

export function snapshotTree(
  items: NavigationItemView[],
): NavigationItemView[] {
  return items
    .filter((item) => item.visible)
    .map((item) => ({
      id: item.id,
      parentId: item.parentId,
      label: item.label,
      href: item.href,
      sortOrder: item.sortOrder,
      visible: item.visible,
      openInNewTab: item.openInNewTab,
      iconKey: item.iconKey,
      updatedAt: item.updatedAt,
      children: snapshotTree(item.children),
    }));
}

export function defaultItemsForPlacement(
  placement: NavigationPlacement,
): Array<{
  label: string;
  href: string;
  sortOrder: number;
  iconKey: string | null;
}> {
  if (placement === "HEADER") {
    return [
      { label: "Shop", href: "/products", sortOrder: 0, iconKey: null },
      { label: "Categories", href: "/categories", sortOrder: 1, iconKey: null },
    ];
  }
  if (placement === "FOOTER") {
    return [
      { label: "Shop", href: "/products", sortOrder: 0, iconKey: null },
      { label: "Track order", href: "/track", sortOrder: 1, iconKey: null },
      { label: "Account", href: "/account", sortOrder: 2, iconKey: null },
    ];
  }
  return [
    { label: "Home", href: "/", sortOrder: 0, iconKey: "home" },
    { label: "Shop", href: "/categories", sortOrder: 1, iconKey: "store" },
    { label: "Cart", href: "/cart", sortOrder: 2, iconKey: "shopping-cart" },
    { label: "You", href: "/account", sortOrder: 3, iconKey: "user-round" },
  ];
}
