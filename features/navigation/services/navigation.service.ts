import "server-only";

import type {
  NavigationItem,
  NavigationMenu,
  NavigationPlacement as PrismaPlacement,
  Prisma,
} from "@/generated/prisma/client";

import { PERMISSIONS } from "@/config/constants";
import { featureFlags } from "@/config/feature-flags";
import { ensureDeploymentStore } from "@/features/identity/services/store.service";
import type { AuthenticatedIdentity } from "@/features/identity/types";
import {
  buildNavTree,
  defaultItemsForPlacement,
  filterVisibleTree,
  snapshotTree,
} from "@/features/navigation/services/navigation-defaults";
import { assertNavigationPermission } from "@/features/navigation/services/navigation-permissions";
import type {
  NavigationItemView,
  NavigationMenuDraftView,
  NavigationPlacement,
  PublishedNavigationView,
} from "@/features/navigation/types";
import {
  parseCreateNavItem,
  parseNavItemId,
  parsePlacement,
  parsePublishNav,
  parseReorderNavItems,
  parseUpdateNavItem,
} from "@/features/navigation/validation";
import { getPrisma, isPrismaUniqueConflict } from "@/lib/db";
import { AppError, NotFoundError, ValidationError } from "@/lib/errors";
import { createLogger } from "@/lib/logging";

const log = createLogger("navigation.service");

type MenuWithItems = NavigationMenu & { items: NavigationItem[] };

function assertNavigationEnabled() {
  if (!featureFlags.navigation) {
    throw new AppError("Navigation management is disabled", {
      code: "NAVIGATION_DISABLED",
      statusCode: 503,
    });
  }
}

function snapshotEquals(
  items: NavigationItemView[],
  publishedPayload: unknown,
): boolean {
  try {
    return (
      JSON.stringify(snapshotTree(items)) ===
      JSON.stringify(publishedPayload ?? null)
    );
  } catch {
    return false;
  }
}

async function ensureMenu(
  storeId: string,
  placement: NavigationPlacement,
): Promise<MenuWithItems> {
  const prisma = getPrisma();
  const existing = await prisma.navigationMenu.findUnique({
    where: { storeId_placement: { storeId, placement } },
    include: { items: true },
  });
  if (existing) {
    return existing;
  }

  const defaults = defaultItemsForPlacement(placement);
  try {
    const created = await prisma.navigationMenu.create({
      data: {
        storeId,
        placement: placement as PrismaPlacement,
        items: {
          create: defaults.map((item) => ({
            label: item.label,
            href: item.href,
            sortOrder: item.sortOrder,
            visible: true,
            openInNewTab: false,
            iconKey: item.iconKey,
          })),
        },
      },
      include: { items: true },
    });
    log.info({ storeId, placement, menuId: created.id }, "Navigation menu created");
    return created;
  } catch (error) {
    if (!isPrismaUniqueConflict(error)) {
      throw error;
    }
    return prisma.navigationMenu.findUniqueOrThrow({
      where: { storeId_placement: { storeId, placement } },
      include: { items: true },
    });
  }
}

function toDraftView(menu: MenuWithItems): NavigationMenuDraftView {
  const items = buildNavTree(menu.items);
  return {
    id: menu.id,
    storeId: menu.storeId,
    placement: menu.placement as NavigationPlacement,
    publishedAt: menu.publishedAt?.toISOString() ?? null,
    hasUnpublishedChanges: !snapshotEquals(items, menu.publishedPayload),
    items,
    updatedAt: menu.updatedAt.toISOString(),
  };
}

export async function getNavigationDraft(
  identity: AuthenticatedIdentity,
  placementInput: unknown,
): Promise<NavigationMenuDraftView> {
  assertNavigationEnabled();
  assertNavigationPermission(
    identity.membership.role,
    PERMISSIONS.MARKETING_VIEW,
  );
  const placement = parsePlacement(placementInput);
  const menu = await ensureMenu(identity.membership.store.id, placement);
  return toDraftView(menu);
}

export async function getAllNavigationDrafts(
  identity: AuthenticatedIdentity,
): Promise<NavigationMenuDraftView[]> {
  const placements: NavigationPlacement[] = ["HEADER", "FOOTER", "MOBILE"];
  return Promise.all(
    placements.map((placement) => getNavigationDraft(identity, placement)),
  );
}

export async function createNavigationItem(
  identity: AuthenticatedIdentity,
  input: unknown,
): Promise<NavigationMenuDraftView> {
  assertNavigationEnabled();
  assertNavigationPermission(
    identity.membership.role,
    PERMISSIONS.MARKETING_EDIT,
  );
  const data = parseCreateNavItem(input);
  const prisma = getPrisma();
  const menu = await ensureMenu(identity.membership.store.id, data.placement);

  if (data.parentId) {
    const parent = menu.items.find((item) => item.id === data.parentId);
    if (!parent || parent.parentId) {
      throw new ValidationError(
        "Nested items can only be placed under a top-level parent",
      );
    }
  }

  const siblings = menu.items.filter(
    (item) => item.parentId === (data.parentId ?? null),
  );
  const maxOrder = siblings.reduce(
    (max, item) => Math.max(max, item.sortOrder),
    -1,
  );

  await prisma.navigationItem.create({
    data: {
      menuId: menu.id,
      parentId: data.parentId,
      label: data.label,
      href: data.href,
      visible: data.visible,
      openInNewTab: data.openInNewTab,
      iconKey: data.iconKey,
      sortOrder: maxOrder + 1,
    },
  });

  log.info({ menuId: menu.id }, "Navigation item created");
  return getNavigationDraft(identity, data.placement);
}

export async function updateNavigationItem(
  identity: AuthenticatedIdentity,
  itemId: string,
  input: unknown,
): Promise<NavigationMenuDraftView> {
  assertNavigationEnabled();
  assertNavigationPermission(
    identity.membership.role,
    PERMISSIONS.MARKETING_EDIT,
  );
  const id = parseNavItemId(itemId);
  const data = parseUpdateNavItem(input);
  const prisma = getPrisma();

  const existing = await prisma.navigationItem.findUnique({
    where: { id },
    include: { menu: true },
  });
  if (
    !existing ||
    existing.menu.storeId !== identity.membership.store.id
  ) {
    throw new NotFoundError("Navigation item not found");
  }

  if (data.parentId !== undefined && data.parentId !== null) {
    if (data.parentId === id) {
      throw new ValidationError("Item cannot be its own parent");
    }
    const parent = await prisma.navigationItem.findFirst({
      where: { id: data.parentId, menuId: existing.menuId },
    });
    if (!parent || parent.parentId) {
      throw new ValidationError(
        "Nested items can only be placed under a top-level parent",
      );
    }
    const childCount = await prisma.navigationItem.count({
      where: { parentId: id },
    });
    if (childCount > 0) {
      throw new ValidationError(
        "Move children first — parents with children cannot nest",
      );
    }
  }

  await prisma.navigationItem.update({
    where: { id },
    data: {
      ...(data.label !== undefined ? { label: data.label } : {}),
      ...(data.href !== undefined ? { href: data.href } : {}),
      ...(data.parentId !== undefined ? { parentId: data.parentId } : {}),
      ...(data.visible !== undefined ? { visible: data.visible } : {}),
      ...(data.openInNewTab !== undefined
        ? { openInNewTab: data.openInNewTab }
        : {}),
      ...(data.iconKey !== undefined ? { iconKey: data.iconKey } : {}),
    },
  });

  return getNavigationDraft(
    identity,
    existing.menu.placement as NavigationPlacement,
  );
}

export async function deleteNavigationItem(
  identity: AuthenticatedIdentity,
  itemId: string,
): Promise<NavigationMenuDraftView> {
  assertNavigationEnabled();
  assertNavigationPermission(
    identity.membership.role,
    PERMISSIONS.MARKETING_EDIT,
  );
  const id = parseNavItemId(itemId);
  const prisma = getPrisma();
  const existing = await prisma.navigationItem.findUnique({
    where: { id },
    include: { menu: true },
  });
  if (
    !existing ||
    existing.menu.storeId !== identity.membership.store.id
  ) {
    throw new NotFoundError("Navigation item not found");
  }

  await prisma.navigationItem.delete({ where: { id } });
  return getNavigationDraft(
    identity,
    existing.menu.placement as NavigationPlacement,
  );
}

export async function reorderNavigationItems(
  identity: AuthenticatedIdentity,
  input: unknown,
): Promise<NavigationMenuDraftView> {
  assertNavigationEnabled();
  assertNavigationPermission(
    identity.membership.role,
    PERMISSIONS.MARKETING_EDIT,
  );
  const { placement, orderedIds, parentId } = parseReorderNavItems(input);
  const prisma = getPrisma();
  const menu = await ensureMenu(identity.membership.store.id, placement);
  const parentKey = parentId ?? null;
  const siblings = menu.items.filter((item) => item.parentId === parentKey);
  const known = new Set(siblings.map((item) => item.id));

  if (
    orderedIds.length !== siblings.length ||
    orderedIds.some((id) => !known.has(id))
  ) {
    throw new AppError("Invalid navigation order", {
      code: "INVALID_NAV_ORDER",
      statusCode: 400,
    });
  }

  await prisma.$transaction(
    orderedIds.map((id, index) =>
      prisma.navigationItem.update({
        where: { id },
        data: { sortOrder: index },
      }),
    ),
  );

  return getNavigationDraft(identity, placement);
}

export async function publishNavigation(
  identity: AuthenticatedIdentity,
  input: unknown,
): Promise<NavigationMenuDraftView> {
  assertNavigationEnabled();
  assertNavigationPermission(
    identity.membership.role,
    PERMISSIONS.MARKETING_EDIT,
  );
  const { placement } = parsePublishNav(input);
  const prisma = getPrisma();
  const menu = await ensureMenu(identity.membership.store.id, placement);
  const tree = buildNavTree(menu.items);
  const payload = snapshotTree(tree);

  const updated = await prisma.navigationMenu.update({
    where: { id: menu.id },
    data: {
      publishedAt: new Date(),
      publishedPayload: payload as unknown as Prisma.InputJsonValue,
    },
    include: { items: true },
  });

  log.info(
    { placement, storeId: identity.membership.store.id },
    "Navigation published",
  );
  return toDraftView(updated);
}

export async function getNavigationPreview(
  identity: AuthenticatedIdentity,
  placementInput: unknown,
): Promise<PublishedNavigationView> {
  assertNavigationEnabled();
  assertNavigationPermission(
    identity.membership.role,
    PERMISSIONS.MARKETING_VIEW,
  );
  const placement = parsePlacement(placementInput);
  const menu = await ensureMenu(identity.membership.store.id, placement);
  return {
    placement,
    publishedAt: menu.publishedAt?.toISOString() ?? null,
    items: filterVisibleTree(buildNavTree(menu.items)),
    isFallback: false,
  };
}

function fallbackItems(
  placement: NavigationPlacement,
): NavigationItemView[] {
  return defaultItemsForPlacement(placement).map((item, index) => ({
    id: `fallback-${placement}-${index}`,
    parentId: null,
    label: item.label,
    href: item.href,
    sortOrder: item.sortOrder,
    visible: true,
    openInNewTab: false,
    iconKey: item.iconKey,
    children: [],
    updatedAt: new Date(0).toISOString(),
  }));
}

/**
 * Public storefront navigation — published snapshot or config fallback.
 */
export async function getPublishedNavigation(
  placement: NavigationPlacement,
): Promise<PublishedNavigationView> {
  if (!featureFlags.navigation) {
    return {
      placement,
      publishedAt: null,
      items: fallbackItems(placement),
      isFallback: true,
    };
  }

  const store = await ensureDeploymentStore();
  const prisma = getPrisma();
  const menu = await prisma.navigationMenu.findUnique({
    where: {
      storeId_placement: { storeId: store.id, placement },
    },
  });

  if (!menu?.publishedPayload || !Array.isArray(menu.publishedPayload)) {
    return {
      placement,
      publishedAt: null,
      items: fallbackItems(placement),
      isFallback: true,
    };
  }

  return {
    placement,
    publishedAt: menu.publishedAt?.toISOString() ?? null,
    items: menu.publishedPayload as NavigationItemView[],
    isFallback: false,
  };
}

export async function getPublishedStorefrontNavigation() {
  const [header, footer, mobile] = await Promise.all([
    getPublishedNavigation("HEADER"),
    getPublishedNavigation("FOOTER"),
    getPublishedNavigation("MOBILE"),
  ]);
  return { header, footer, mobile };
}
