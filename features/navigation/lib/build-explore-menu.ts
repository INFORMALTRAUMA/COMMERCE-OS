import type { CategoryTreeNode } from "@/features/catalog/types";
import type { ExploreIntentId } from "@/config/explore-nav.config";

/**
 * A department ready for mega menus — aisles nested under Shop, never in the bar.
 */
export type ExploreLink = {
  id: string;
  label: string;
  href: string;
  description?: string;
  imageUrl?: string | null;
};

export type ExploreDepartment = {
  id: string;
  slug: string;
  label: string;
  href: string;
  imageUrl: string | null;
  aisles: ExploreLink[];
  matchesPath: (pathname: string) => boolean;
};

export type ExploreIntent = {
  id: ExploreIntentId;
  label: string;
  href: string;
  matchesPath: (pathname: string, search?: string) => boolean;
};

export type ExploreMenuModel = {
  intents: ExploreIntent[];
  departments: ExploreDepartment[];
  discovery: ExploreLink[];
  rooms: ExploreLink[];
  collections: ExploreLink[];
  featuredHighlights: ExploreLink[];
  salePromo: ExploreLink & { cta: string };
  defaultPromo: ExploreLink & { cta: string };
  /** Lead department image for promotional panels. */
  leadImageUrl: string | null;
  leadLabel: string;
};

function hasSomethingToBuy(node: CategoryTreeNode): boolean {
  return node.productCount > 0 || node.children.some(hasSomethingToBuy);
}

function matchesDepartment(
  pathname: string,
  department: CategoryTreeNode,
): boolean {
  const paths = [
    `/categories/${department.slug}`,
    ...department.children.map((child) => `/categories/${child.slug}`),
  ];
  return paths.some(
    (path) => pathname === path || pathname.startsWith(`${path}/`),
  );
}

type IntentConfig = {
  id: ExploreIntentId;
  label: string;
  href: string;
  activePaths: readonly string[];
  activeSearch?: string;
};

type ExploreBuildConfig = {
  intents: ReadonlyArray<IntentConfig>;
  discovery: ReadonlyArray<ExploreLink>;
  rooms: ReadonlyArray<ExploreLink>;
  collections: ReadonlyArray<
    ExploreLink & { imageSlug?: string }
  >;
  featuredHighlights: ReadonlyArray<ExploreLink>;
  salePromo: ExploreLink & { cta: string };
  defaultPromo: ExploreLink & { cta: string };
};

/**
 * Build the explore menu from the live category tree + curated intent config.
 * Categories never become top-level bar items.
 */
export function buildExploreMenu(
  departments: CategoryTreeNode[],
  config: ExploreBuildConfig,
): ExploreMenuModel {
  const sellable = departments.filter(hasSomethingToBuy);

  const mapped: ExploreDepartment[] = sellable.map((department) => {
    const aisles = department.children
      .filter(hasSomethingToBuy)
      .map((child) => ({
        id: child.id,
        label: child.name,
        href: `/categories/${child.slug}`,
        imageUrl: child.imageUrl,
      }));

    return {
      id: department.id,
      slug: department.slug,
      label: department.name,
      href: `/categories/${department.slug}`,
      imageUrl: department.imageUrl,
      aisles,
      matchesPath: (pathname: string) =>
        matchesDepartment(pathname, department),
    };
  });

  const bySlug = new Map(mapped.map((department) => [department.slug, department]));

  const collections: ExploreLink[] = config.collections.map((entry) => {
    const imageSlug = "imageSlug" in entry ? entry.imageSlug : undefined;
    const matched = imageSlug ? bySlug.get(imageSlug) : undefined;
    return {
      id: entry.id,
      label: entry.label,
      href: entry.href,
      description: entry.description,
      imageUrl: matched?.imageUrl ?? null,
    };
  });

  const lead =
    mapped.find((department) => Boolean(department.imageUrl)) ?? mapped[0];

  const intents: ExploreIntent[] = config.intents.map((intent) => ({
    id: intent.id,
    label: intent.label,
    href: intent.href,
    matchesPath: (pathname: string, search = "") => {
      if (intent.activeSearch && search.includes(intent.activeSearch)) {
        return true;
      }
      if (intent.id === "shop") {
        // Shop is active on category/product browse, but not when a more
        // specific intent (sale, featured, new) already owns the URL.
        if (search.includes("sort=newest")) return false;
        if (pathname.startsWith("/categories/archive-sale")) return false;
        if (pathname.startsWith("/categories/gifting")) return false;
        return intent.activePaths.some(
          (path) => pathname === path || pathname.startsWith(`${path}/`),
        );
      }
      return intent.activePaths.some(
        (path) => pathname === path || pathname.startsWith(`${path}/`),
      );
    },
  }));

  return {
    intents,
    departments: mapped,
    discovery: [...config.discovery],
    rooms: [...config.rooms],
    collections,
    featuredHighlights: [...config.featuredHighlights],
    salePromo: { ...config.salePromo },
    defaultPromo: { ...config.defaultPromo },
    leadImageUrl: lead?.imageUrl ?? null,
    leadLabel: lead?.label ?? "Shop",
  };
}
