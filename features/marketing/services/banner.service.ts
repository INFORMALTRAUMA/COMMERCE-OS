import "server-only";

import type {
  Banner,
  BannerBoard,
  BannerPlacement as PrismaPlacement,
  Prisma,
} from "@/generated/prisma/client";

import { PERMISSIONS } from "@/config/constants";
import { featureFlags } from "@/config/feature-flags";
import { ensureDeploymentStore } from "@/features/identity/services/store.service";
import type { AuthenticatedIdentity } from "@/features/identity/types";
import {
  isBannerInSchedule,
  toBannerView,
} from "@/features/marketing/services/banner-defaults";
import { assertMarketingPermission } from "@/features/marketing/services/marketing-permissions";
import type {
  BannerBoardDraftView,
  BannerPlacement,
  BannerView,
  PublishedBannersView,
} from "@/features/marketing/types";
import {
  parseBannerId,
  parseCreateBanner,
  parseReorderBanners,
  parseUpdateBanner,
} from "@/features/marketing/validation";
import { getPrisma, isPrismaUniqueConflict } from "@/lib/db";
import { AppError, NotFoundError } from "@/lib/errors";
import { createLogger } from "@/lib/logging";

const log = createLogger("marketing.banners");

type BoardWithBanners = BannerBoard & { banners: Banner[] };

function assertMarketingEnabled() {
  if (!featureFlags.marketing) {
    throw new AppError("Banner management is disabled", {
      code: "MARKETING_DISABLED",
      statusCode: 503,
    });
  }
}

function snapshotEquals(
  banners: BannerView[],
  publishedPayload: unknown,
): boolean {
  if (!publishedPayload || !Array.isArray(publishedPayload)) {
    return false;
  }
  try {
    const draft = JSON.stringify(
      banners
        .filter((banner) => banner.enabled)
        .map((banner) => ({
          id: banner.id,
          name: banner.name,
          headline: banner.headline,
          subheadline: banner.subheadline,
          desktopImageUrl: banner.desktopImageUrl,
          mobileImageUrl: banner.mobileImageUrl,
          alt: banner.alt,
          ctaLabel: banner.ctaLabel,
          ctaHref: banner.ctaHref,
          placement: banner.placement,
          sortOrder: banner.sortOrder,
          enabled: banner.enabled,
          startsAt: banner.startsAt,
          endsAt: banner.endsAt,
        })),
    );
    const published = JSON.stringify(
      (publishedPayload as BannerView[]).map((banner) => ({
        id: banner.id,
        name: banner.name,
        headline: banner.headline,
        subheadline: banner.subheadline,
        desktopImageUrl: banner.desktopImageUrl,
        mobileImageUrl: banner.mobileImageUrl,
        alt: banner.alt,
        ctaLabel: banner.ctaLabel,
        ctaHref: banner.ctaHref,
        placement: banner.placement,
        sortOrder: banner.sortOrder,
        enabled: banner.enabled,
        startsAt: banner.startsAt,
        endsAt: banner.endsAt,
      })),
    );
    return draft === published;
  } catch {
    return false;
  }
}

async function ensureBannerBoard(storeId: string): Promise<BoardWithBanners> {
  const prisma = getPrisma();
  const existing = await prisma.bannerBoard.findUnique({
    where: { storeId },
    include: { banners: { orderBy: { sortOrder: "asc" } } },
  });
  if (existing) {
    return existing;
  }

  try {
    const created = await prisma.bannerBoard.create({
      data: { storeId },
      include: { banners: { orderBy: { sortOrder: "asc" } } },
    });
    log.info({ storeId, boardId: created.id }, "Banner board created");
    return created;
  } catch (error) {
    if (!isPrismaUniqueConflict(error)) {
      throw error;
    }
    return prisma.bannerBoard.findUniqueOrThrow({
      where: { storeId },
      include: { banners: { orderBy: { sortOrder: "asc" } } },
    });
  }
}

function toDraftView(board: BoardWithBanners): BannerBoardDraftView {
  const banners = board.banners.map((banner) =>
    toBannerView({
      ...banner,
      placement: banner.placement as BannerPlacement,
    }),
  );
  return {
    id: board.id,
    storeId: board.storeId,
    publishedAt: board.publishedAt?.toISOString() ?? null,
    hasUnpublishedChanges: !snapshotEquals(banners, board.publishedPayload),
    banners,
    updatedAt: board.updatedAt.toISOString(),
  };
}

export async function getBannerBoardDraft(
  identity: AuthenticatedIdentity,
): Promise<BannerBoardDraftView> {
  assertMarketingEnabled();
  assertMarketingPermission(identity.membership.role, PERMISSIONS.MARKETING_VIEW);
  const board = await ensureBannerBoard(identity.membership.store.id);
  return toDraftView(board);
}

export async function createBanner(
  identity: AuthenticatedIdentity,
  input: unknown,
): Promise<BannerBoardDraftView> {
  assertMarketingEnabled();
  assertMarketingPermission(identity.membership.role, PERMISSIONS.MARKETING_EDIT);
  const data = parseCreateBanner(input);
  const prisma = getPrisma();
  const board = await ensureBannerBoard(identity.membership.store.id);
  const maxOrder = board.banners.reduce(
    (max, banner) => Math.max(max, banner.sortOrder),
    -1,
  );

  await prisma.banner.create({
    data: {
      bannerBoardId: board.id,
      name: data.name,
      headline: data.headline,
      subheadline: data.subheadline,
      desktopImageUrl: data.desktopImageUrl,
      mobileImageUrl: data.mobileImageUrl,
      alt: data.alt,
      ctaLabel: data.ctaLabel,
      ctaHref: data.ctaHref,
      placement: data.placement as PrismaPlacement,
      enabled: data.enabled,
      startsAt: data.startsAt,
      endsAt: data.endsAt,
      sortOrder: maxOrder + 1,
    },
  });

  log.info({ storeId: identity.membership.store.id }, "Banner created");
  return toDraftView(await ensureBannerBoard(identity.membership.store.id));
}

export async function updateBanner(
  identity: AuthenticatedIdentity,
  bannerId: string,
  input: unknown,
): Promise<BannerBoardDraftView> {
  assertMarketingEnabled();
  assertMarketingPermission(identity.membership.role, PERMISSIONS.MARKETING_EDIT);
  const id = parseBannerId(bannerId);
  const data = parseUpdateBanner(input);
  const prisma = getPrisma();
  const board = await ensureBannerBoard(identity.membership.store.id);
  const existing = board.banners.find((banner) => banner.id === id);
  if (!existing) {
    throw new NotFoundError("Banner not found");
  }

  await prisma.banner.update({
    where: { id },
    data: {
      ...(data.name !== undefined ? { name: data.name } : {}),
      ...(data.headline !== undefined ? { headline: data.headline } : {}),
      ...(data.subheadline !== undefined
        ? { subheadline: data.subheadline }
        : {}),
      ...(data.desktopImageUrl !== undefined
        ? { desktopImageUrl: data.desktopImageUrl }
        : {}),
      ...(data.mobileImageUrl !== undefined
        ? { mobileImageUrl: data.mobileImageUrl }
        : {}),
      ...(data.alt !== undefined ? { alt: data.alt } : {}),
      ...(data.ctaLabel !== undefined ? { ctaLabel: data.ctaLabel } : {}),
      ...(data.ctaHref !== undefined ? { ctaHref: data.ctaHref } : {}),
      ...(data.placement !== undefined
        ? { placement: data.placement as PrismaPlacement }
        : {}),
      ...(data.enabled !== undefined ? { enabled: data.enabled } : {}),
      ...(data.startsAt !== undefined ? { startsAt: data.startsAt } : {}),
      ...(data.endsAt !== undefined ? { endsAt: data.endsAt } : {}),
    },
  });

  log.info({ bannerId: id }, "Banner updated");
  return toDraftView(await ensureBannerBoard(identity.membership.store.id));
}

export async function deleteBanner(
  identity: AuthenticatedIdentity,
  bannerId: string,
): Promise<BannerBoardDraftView> {
  assertMarketingEnabled();
  assertMarketingPermission(identity.membership.role, PERMISSIONS.MARKETING_EDIT);
  const id = parseBannerId(bannerId);
  const prisma = getPrisma();
  const board = await ensureBannerBoard(identity.membership.store.id);
  const existing = board.banners.find((banner) => banner.id === id);
  if (!existing) {
    throw new NotFoundError("Banner not found");
  }

  await prisma.banner.delete({ where: { id } });
  log.info({ bannerId: id }, "Banner deleted");
  return toDraftView(await ensureBannerBoard(identity.membership.store.id));
}

export async function reorderBanners(
  identity: AuthenticatedIdentity,
  input: unknown,
): Promise<BannerBoardDraftView> {
  assertMarketingEnabled();
  assertMarketingPermission(identity.membership.role, PERMISSIONS.MARKETING_EDIT);
  const { orderedIds } = parseReorderBanners(input);
  const prisma = getPrisma();
  const board = await ensureBannerBoard(identity.membership.store.id);
  const known = new Set(board.banners.map((banner) => banner.id));
  if (
    orderedIds.length !== board.banners.length ||
    orderedIds.some((id) => !known.has(id))
  ) {
    throw new AppError("Invalid banner order", {
      code: "INVALID_BANNER_ORDER",
      statusCode: 400,
    });
  }

  await prisma.$transaction(
    orderedIds.map((id, index) =>
      prisma.banner.update({
        where: { id },
        data: { sortOrder: index },
      }),
    ),
  );

  log.info({ storeId: identity.membership.store.id }, "Banners reordered");
  return toDraftView(await ensureBannerBoard(identity.membership.store.id));
}

export async function publishBanners(
  identity: AuthenticatedIdentity,
): Promise<BannerBoardDraftView> {
  assertMarketingEnabled();
  assertMarketingPermission(identity.membership.role, PERMISSIONS.MARKETING_EDIT);
  const prisma = getPrisma();
  const board = await ensureBannerBoard(identity.membership.store.id);
  const banners = board.banners
    .filter((banner) => banner.enabled)
    .map((banner) =>
      toBannerView({
        ...banner,
        placement: banner.placement as BannerPlacement,
      }),
    );

  const updated = await prisma.bannerBoard.update({
    where: { id: board.id },
    data: {
      publishedAt: new Date(),
      publishedPayload: banners as unknown as Prisma.InputJsonValue,
    },
    include: { banners: { orderBy: { sortOrder: "asc" } } },
  });

  log.info(
    { storeId: identity.membership.store.id, count: banners.length },
    "Banners published",
  );
  return toDraftView(updated);
}

export async function getBannerPreview(
  identity: AuthenticatedIdentity,
): Promise<PublishedBannersView> {
  assertMarketingEnabled();
  assertMarketingPermission(identity.membership.role, PERMISSIONS.MARKETING_VIEW);
  const board = await ensureBannerBoard(identity.membership.store.id);
  const now = new Date();
  const banners = board.banners
    .map((banner) =>
      toBannerView({
        ...banner,
        placement: banner.placement as BannerPlacement,
      }),
    )
    .filter((banner) => isBannerInSchedule(banner, now));

  return {
    publishedAt: board.publishedAt?.toISOString() ?? null,
    banners,
  };
}

/**
 * Public storefront banners — published snapshot, filtered by schedule.
 */
export async function getPublishedBanners(options?: {
  placement?: BannerPlacement;
}): Promise<PublishedBannersView> {
  assertMarketingEnabled();
  const store = await ensureDeploymentStore();
  const prisma = getPrisma();
  const board = await prisma.bannerBoard.findUnique({
    where: { storeId: store.id },
  });

  if (!board?.publishedPayload || !Array.isArray(board.publishedPayload)) {
    return { publishedAt: null, banners: [] };
  }

  const now = new Date();
  let banners = (board.publishedPayload as BannerView[]).filter((banner) =>
    isBannerInSchedule(banner, now),
  );

  if (options?.placement === "HOMEPAGE_TOP") {
    banners = banners.filter(
      (banner) =>
        banner.placement === "HOMEPAGE_TOP" || banner.placement === "GLOBAL",
    );
  } else if (options?.placement) {
    banners = banners.filter(
      (banner) => banner.placement === options.placement,
    );
  }

  banners = [...banners].sort((a, b) => a.sortOrder - b.sortOrder);

  return {
    publishedAt: board.publishedAt?.toISOString() ?? null,
    banners,
  };
}
