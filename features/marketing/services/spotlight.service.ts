import "server-only";

import type {
  Prisma,
  SpotlightAudience as PrismaAudience,
  SpotlightBoard,
  SpotlightItem,
} from "@/generated/prisma/client";

import { spotlightConfig } from "@/config/spotlight.config";
import { PERMISSIONS } from "@/config/constants";
import { featureFlags } from "@/config/feature-flags";
import { ensureDeploymentStore } from "@/features/identity/services/store.service";
import type { AuthenticatedIdentity } from "@/features/identity/types";
import { assertMarketingPermission } from "@/features/marketing/services/marketing-permissions";
import { toSpotlightItemView } from "@/features/marketing/services/spotlight-defaults";
import type {
  PublishedSpotlightsView,
  SpotlightAudience,
  SpotlightBoardDraftView,
  SpotlightItemView,
} from "@/features/marketing/types/spotlight";
import {
  parseCreateSpotlight,
  parseReorderSpotlights,
  parseSpotlightBoardSettings,
  parseSpotlightId,
  parseUpdateSpotlight,
} from "@/features/marketing/validation/spotlight";
import { spotlights as spotlightSeeds } from "@/mock-data/spotlights";
import { getPrisma, isPrismaUniqueConflict } from "@/lib/db";
import { AppError, NotFoundError } from "@/lib/errors";
import { createLogger } from "@/lib/logging";

const log = createLogger("marketing.spotlight");

type BoardWithItems = SpotlightBoard & { items: SpotlightItem[] };

function assertMarketingEnabled() {
  if (!featureFlags.marketing) {
    throw new AppError("Marketing is disabled", {
      code: "MARKETING_DISABLED",
      statusCode: 503,
    });
  }
}

function snapshotItems(items: SpotlightItemView[]) {
  return items
    .filter((item) => item.enabled)
    .map((item) => ({
      id: item.id,
      name: item.name,
      eyebrow: item.eyebrow,
      headline: item.headline,
      description: item.description,
      ctaLabel: item.ctaLabel,
      ctaHref: item.ctaHref,
      iconKey: item.iconKey,
      backgroundTone: item.backgroundTone,
      textTone: item.textTone,
      audience: item.audience,
      priority: item.priority,
      sortOrder: item.sortOrder,
      enabled: item.enabled,
      startsAt: item.startsAt,
      endsAt: item.endsAt,
      showCountdown: item.showCountdown,
      updatedAt: item.updatedAt,
    }));
}

function snapshotEquals(
  items: SpotlightItemView[],
  publishedPayload: unknown,
  rotationMs: number,
  publishedRotationMs?: number,
): boolean {
  if (!publishedPayload || typeof publishedPayload !== "object") return false;
  try {
    const payload = publishedPayload as {
      rotationMs?: number;
      items?: SpotlightItemView[];
    };
    const draft = JSON.stringify({
      rotationMs,
      items: snapshotItems(items),
    });
    const published = JSON.stringify({
      rotationMs: payload.rotationMs ?? publishedRotationMs,
      items: (payload.items ?? []).map((item) => ({
        id: item.id,
        name: item.name,
        eyebrow: item.eyebrow,
        headline: item.headline,
        description: item.description,
        ctaLabel: item.ctaLabel,
        ctaHref: item.ctaHref,
        iconKey: item.iconKey,
        backgroundTone: item.backgroundTone,
        textTone: item.textTone,
        audience: item.audience,
        priority: item.priority,
        sortOrder: item.sortOrder,
        enabled: item.enabled,
        startsAt: item.startsAt,
        endsAt: item.endsAt,
        showCountdown: item.showCountdown,
        updatedAt: item.updatedAt,
      })),
    });
    return draft === published;
  } catch {
    return false;
  }
}

function fallbackPublished(): PublishedSpotlightsView {
  const now = new Date().toISOString();
  return {
    rotationMs: spotlightConfig.defaultRotationMs,
    publishedAt: null,
    isFallback: true,
    items: spotlightSeeds
      .filter((item) => item.enabled)
      .map((item, index) => ({
        id: `fallback-${item.name}`,
        name: item.name,
        eyebrow: item.eyebrow,
        headline: item.headline,
        description: item.description,
        ctaLabel: item.ctaLabel,
        ctaHref: item.ctaHref,
        iconKey: item.iconKey,
        backgroundTone: item.backgroundTone,
        textTone: item.textTone,
        audience: item.audience,
        priority: item.priority,
        sortOrder: item.sortOrder,
        enabled: item.enabled,
        startsAt: item.startsAt,
        endsAt: item.endsAt,
        showCountdown: item.showCountdown,
        updatedAt: now,
        // silence unused
        ...(index >= 0 ? {} : {}),
      })),
  };
}

async function ensureSpotlightBoard(storeId: string): Promise<BoardWithItems> {
  const prisma = getPrisma();
  try {
    return await prisma.spotlightBoard.upsert({
      where: { storeId },
      create: {
        storeId,
        rotationMs: spotlightConfig.defaultRotationMs,
      },
      update: {},
      include: { items: { orderBy: [{ priority: "desc" }, { sortOrder: "asc" }] } },
    });
  } catch (error) {
    if (isPrismaUniqueConflict(error)) {
      return prisma.spotlightBoard.findUniqueOrThrow({
        where: { storeId },
        include: {
          items: { orderBy: [{ priority: "desc" }, { sortOrder: "asc" }] },
        },
      });
    }
    throw error;
  }
}

export async function getSpotlightDraft(
  identity: AuthenticatedIdentity,
): Promise<SpotlightBoardDraftView> {
  assertMarketingEnabled();
  assertMarketingPermission(identity.membership.role, PERMISSIONS.MARKETING_VIEW);
  const board = await ensureSpotlightBoard(identity.membership.store.id);
  const items = board.items.map(toSpotlightItemView);
  return {
    id: board.id,
    storeId: board.storeId,
    rotationMs: board.rotationMs,
    publishedAt: board.publishedAt?.toISOString() ?? null,
    hasUnpublishedChanges: !snapshotEquals(
      items,
      board.publishedPayload,
      board.rotationMs,
    ),
    items,
    updatedAt: board.updatedAt.toISOString(),
  };
}

export async function getPublishedSpotlights(): Promise<PublishedSpotlightsView> {
  if (!featureFlags.marketing) {
    return fallbackPublished();
  }

  try {
    const store = await ensureDeploymentStore();
    const prisma = getPrisma();
    const board = await prisma.spotlightBoard.findUnique({
      where: { storeId: store.id },
    });

    if (!board?.publishedPayload) {
      return fallbackPublished();
    }

    const payload = board.publishedPayload as {
      rotationMs?: number;
      items?: SpotlightItemView[];
    };

    const items = (payload.items ?? []).filter((item) => item.enabled);
    if (items.length === 0) {
      return fallbackPublished();
    }

    return {
      rotationMs:
        payload.rotationMs ??
        board.rotationMs ??
        spotlightConfig.defaultRotationMs,
      publishedAt: board.publishedAt?.toISOString() ?? null,
      items,
      isFallback: false,
    };
  } catch (error) {
    log.warn({ err: error }, "Spotlight publish read failed — using fallback");
    return fallbackPublished();
  }
}

export async function createSpotlightItem(
  identity: AuthenticatedIdentity,
  input: unknown,
) {
  assertMarketingEnabled();
  assertMarketingPermission(identity.membership.role, PERMISSIONS.MARKETING_EDIT);
  const data = parseCreateSpotlight(input);
  const board = await ensureSpotlightBoard(identity.membership.store.id);
  const prisma = getPrisma();
  const maxOrder = board.items.reduce(
    (max, item) => Math.max(max, item.sortOrder),
    -1,
  );

  const item = await prisma.spotlightItem.create({
    data: {
      spotlightBoardId: board.id,
      name: data.name,
      eyebrow: data.eyebrow || null,
      headline: data.headline,
      description: data.description || null,
      ctaLabel: data.ctaLabel || null,
      ctaHref: data.ctaHref || null,
      iconKey: data.iconKey || null,
      backgroundTone: data.backgroundTone,
      textTone: data.textTone,
      audience: data.audience as PrismaAudience,
      priority: data.priority,
      sortOrder: data.sortOrder ?? maxOrder + 1,
      enabled: data.enabled,
      startsAt: data.startsAt ? new Date(data.startsAt) : null,
      endsAt: data.endsAt ? new Date(data.endsAt) : null,
      showCountdown: data.showCountdown,
    },
  });

  log.info({ itemId: item.id }, "Spotlight item created");
  return toSpotlightItemView(item);
}

export async function updateSpotlightItem(
  identity: AuthenticatedIdentity,
  input: unknown,
) {
  assertMarketingEnabled();
  assertMarketingPermission(identity.membership.role, PERMISSIONS.MARKETING_EDIT);
  const data = parseUpdateSpotlight(input);
  const board = await ensureSpotlightBoard(identity.membership.store.id);
  const prisma = getPrisma();
  const existing = board.items.find((item) => item.id === data.id);
  if (!existing) throw new NotFoundError("Spotlight item not found");

  const item = await prisma.spotlightItem.update({
    where: { id: data.id },
    data: {
      ...(data.name !== undefined ? { name: data.name } : {}),
      ...(data.eyebrow !== undefined ? { eyebrow: data.eyebrow || null } : {}),
      ...(data.headline !== undefined ? { headline: data.headline } : {}),
      ...(data.description !== undefined
        ? { description: data.description || null }
        : {}),
      ...(data.ctaLabel !== undefined ? { ctaLabel: data.ctaLabel || null } : {}),
      ...(data.ctaHref !== undefined ? { ctaHref: data.ctaHref || null } : {}),
      ...(data.iconKey !== undefined ? { iconKey: data.iconKey || null } : {}),
      ...(data.backgroundTone !== undefined
        ? { backgroundTone: data.backgroundTone }
        : {}),
      ...(data.textTone !== undefined ? { textTone: data.textTone } : {}),
      ...(data.audience !== undefined
        ? { audience: data.audience as PrismaAudience }
        : {}),
      ...(data.priority !== undefined ? { priority: data.priority } : {}),
      ...(data.sortOrder !== undefined ? { sortOrder: data.sortOrder } : {}),
      ...(data.enabled !== undefined ? { enabled: data.enabled } : {}),
      ...(data.startsAt !== undefined
        ? { startsAt: data.startsAt ? new Date(data.startsAt) : null }
        : {}),
      ...(data.endsAt !== undefined
        ? { endsAt: data.endsAt ? new Date(data.endsAt) : null }
        : {}),
      ...(data.showCountdown !== undefined
        ? { showCountdown: data.showCountdown }
        : {}),
    },
  });

  return toSpotlightItemView(item);
}

export async function deleteSpotlightItem(
  identity: AuthenticatedIdentity,
  input: unknown,
) {
  assertMarketingEnabled();
  assertMarketingPermission(identity.membership.role, PERMISSIONS.MARKETING_EDIT);
  const id = parseSpotlightId(input);
  const board = await ensureSpotlightBoard(identity.membership.store.id);
  if (!board.items.some((item) => item.id === id)) {
    throw new NotFoundError("Spotlight item not found");
  }
  const prisma = getPrisma();
  await prisma.spotlightItem.delete({ where: { id } });
}

export async function reorderSpotlightItems(
  identity: AuthenticatedIdentity,
  input: unknown,
) {
  assertMarketingEnabled();
  assertMarketingPermission(identity.membership.role, PERMISSIONS.MARKETING_EDIT);
  const { orderedIds } = parseReorderSpotlights(input);
  const board = await ensureSpotlightBoard(identity.membership.store.id);
  const prisma = getPrisma();
  await prisma.$transaction(
    orderedIds.map((id, index) =>
      prisma.spotlightItem.updateMany({
        where: { id, spotlightBoardId: board.id },
        data: { sortOrder: index },
      }),
    ),
  );
}

export async function updateSpotlightBoardSettings(
  identity: AuthenticatedIdentity,
  input: unknown,
) {
  assertMarketingEnabled();
  assertMarketingPermission(identity.membership.role, PERMISSIONS.MARKETING_EDIT);
  const data = parseSpotlightBoardSettings(input);
  const board = await ensureSpotlightBoard(identity.membership.store.id);
  const prisma = getPrisma();
  await prisma.spotlightBoard.update({
    where: { id: board.id },
    data: { rotationMs: data.rotationMs },
  });
}

export async function publishSpotlights(identity: AuthenticatedIdentity) {
  assertMarketingEnabled();
  assertMarketingPermission(identity.membership.role, PERMISSIONS.MARKETING_EDIT);
  const board = await ensureSpotlightBoard(identity.membership.store.id);
  const items = board.items.map(toSpotlightItemView);
  const prisma = getPrisma();
  const payload = {
    rotationMs: board.rotationMs,
    items: snapshotItems(items),
  };

  await prisma.spotlightBoard.update({
    where: { id: board.id },
    data: {
      publishedAt: new Date(),
      publishedPayload: payload as unknown as Prisma.InputJsonValue,
    },
  });

  log.info({ storeId: board.storeId, count: payload.items.length }, "Spotlights published");
  return getSpotlightDraft(identity);
}
