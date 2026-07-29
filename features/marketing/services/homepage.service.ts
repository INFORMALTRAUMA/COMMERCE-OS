import "server-only";

import type { Prisma } from "@/generated/prisma/client";

import { PERMISSIONS } from "@/config/constants";
import { featureFlags } from "@/config/feature-flags";
import type { AuthenticatedIdentity } from "@/features/identity/types";
import {
  defaultContentForType,
  toSectionView,
} from "@/features/marketing/services/homepage-defaults";
import { assertMarketingPermission } from "@/features/marketing/services/marketing-permissions";
import type {
  HomepageDraftView,
  HomepageSectionView,
  PublishedHomepageView,
} from "@/features/marketing/types";
import {
  parseCreateSection,
  parseReorderSections,
  parseSectionId,
  parseUpdateSection,
} from "@/features/marketing/validation";
import { getPrisma, isPrismaUniqueConflict } from "@/lib/db";
import { AppError, NotFoundError, ValidationError } from "@/lib/errors";
import { createLogger } from "@/lib/logging";
import { ensureDeploymentStore } from "@/features/identity/services/store.service";

const log = createLogger("marketing.homepage");

function assertMarketingEnabled() {
  if (!featureFlags.marketing) {
    throw new AppError("Homepage builder is disabled", {
      code: "MARKETING_DISABLED",
      statusCode: 503,
    });
  }
}

function snapshotEquals(
  sections: HomepageSectionView[],
  publishedPayload: unknown,
): boolean {
  if (!publishedPayload || !Array.isArray(publishedPayload)) {
    return false;
  }
  try {
    const draft = JSON.stringify(
      sections
        .filter((section) => section.enabled)
        .map((section) => ({
          id: section.id,
          type: section.type,
          sortOrder: section.sortOrder,
          enabled: section.enabled,
          content: section.content,
        })),
    );
    const published = JSON.stringify(
      (publishedPayload as HomepageSectionView[]).map((section) => ({
        id: section.id,
        type: section.type,
        sortOrder: section.sortOrder,
        enabled: section.enabled,
        content: section.content,
      })),
    );
    return draft === published;
  } catch {
    return false;
  }
}

async function ensureHomepage(storeId: string) {
  const prisma = getPrisma();
  const existing = await prisma.homepage.findUnique({
    where: { storeId },
    include: { sections: { orderBy: { sortOrder: "asc" } } },
  });
  if (existing) {
    return existing;
  }

  try {
    const created = await prisma.homepage.create({
      data: {
        storeId,
        sections: {
          create: [
            {
              type: "HERO",
              sortOrder: 0,
              enabled: true,
              content: defaultContentForType("HERO") as Prisma.InputJsonValue,
            },
            {
              type: "FEATURED_PRODUCTS",
              sortOrder: 1,
              enabled: true,
              content: defaultContentForType(
                "FEATURED_PRODUCTS",
              ) as Prisma.InputJsonValue,
            },
            {
              type: "CATEGORIES",
              sortOrder: 2,
              enabled: true,
              content: defaultContentForType(
                "CATEGORIES",
              ) as Prisma.InputJsonValue,
            },
          ],
        },
      },
      include: { sections: { orderBy: { sortOrder: "asc" } } },
    });

    log.info({ storeId, homepageId: created.id }, "Homepage draft created");
    return created;
  } catch (error) {
    if (!isPrismaUniqueConflict(error)) {
      throw error;
    }
    return prisma.homepage.findUniqueOrThrow({
      where: { storeId },
      include: { sections: { orderBy: { sortOrder: "asc" } } },
    });
  }
}

function toDraftView(
  homepage: Awaited<ReturnType<typeof ensureHomepage>>,
): HomepageDraftView {
  const sections = homepage.sections.map(toSectionView);
  return {
    id: homepage.id,
    storeId: homepage.storeId,
    publishedAt: homepage.publishedAt?.toISOString() ?? null,
    hasUnpublishedChanges: !snapshotEquals(
      sections,
      homepage.publishedPayload,
    ),
    sections,
    updatedAt: homepage.updatedAt.toISOString(),
  };
}

export async function getHomepageDraft(
  identity: AuthenticatedIdentity,
): Promise<HomepageDraftView> {
  assertMarketingEnabled();
  assertMarketingPermission(
    identity.membership.role,
    PERMISSIONS.MARKETING_VIEW,
  );
  const homepage = await ensureHomepage(identity.membership.store.id);
  return toDraftView(homepage);
}

export async function createHomepageSection(
  identity: AuthenticatedIdentity,
  input: unknown,
): Promise<HomepageDraftView> {
  assertMarketingEnabled();
  assertMarketingPermission(
    identity.membership.role,
    PERMISSIONS.MARKETING_EDIT,
  );
  const { type } = parseCreateSection(input);
  const storeId = identity.membership.store.id;
  const prisma = getPrisma();
  const homepage = await ensureHomepage(storeId);
  const nextOrder =
    homepage.sections.reduce(
      (max, section) => Math.max(max, section.sortOrder),
      -1,
    ) + 1;

  await prisma.homepageSection.create({
    data: {
      homepageId: homepage.id,
      type,
      sortOrder: nextOrder,
      enabled: true,
      content: defaultContentForType(type) as Prisma.InputJsonValue,
    },
  });

  log.info({ storeId, type }, "Homepage section created");
  return getHomepageDraft(identity);
}

export async function updateHomepageSection(
  identity: AuthenticatedIdentity,
  sectionIdInput: unknown,
  input: unknown,
): Promise<HomepageDraftView> {
  assertMarketingEnabled();
  assertMarketingPermission(
    identity.membership.role,
    PERMISSIONS.MARKETING_EDIT,
  );
  const sectionId = parseSectionId(sectionIdInput);
  const storeId = identity.membership.store.id;
  const prisma = getPrisma();

  const section = await prisma.homepageSection.findFirst({
    where: { id: sectionId, homepage: { storeId } },
  });
  if (!section) {
    throw new NotFoundError("Section not found");
  }

  const data = parseUpdateSection(section.type, input);
  await prisma.homepageSection.update({
    where: { id: sectionId },
    data: {
      ...(data.enabled !== undefined ? { enabled: data.enabled } : {}),
      ...(data.content !== undefined
        ? { content: data.content as Prisma.InputJsonValue }
        : {}),
    },
  });
  await prisma.homepage.update({
    where: { id: section.homepageId },
    data: { updatedAt: new Date() },
  });

  log.info({ sectionId, type: section.type }, "Homepage section updated");
  return getHomepageDraft(identity);
}

export async function deleteHomepageSection(
  identity: AuthenticatedIdentity,
  sectionIdInput: unknown,
): Promise<HomepageDraftView> {
  assertMarketingEnabled();
  assertMarketingPermission(
    identity.membership.role,
    PERMISSIONS.MARKETING_EDIT,
  );
  const sectionId = parseSectionId(sectionIdInput);
  const storeId = identity.membership.store.id;
  const prisma = getPrisma();

  const section = await prisma.homepageSection.findFirst({
    where: { id: sectionId, homepage: { storeId } },
  });
  if (!section) {
    throw new NotFoundError("Section not found");
  }

  const remaining = await prisma.homepageSection.count({
    where: { homepageId: section.homepageId },
  });
  if (remaining <= 1) {
    throw new ValidationError("Keep at least one homepage section");
  }

  await prisma.homepageSection.delete({ where: { id: sectionId } });
  log.info({ sectionId }, "Homepage section deleted");
  return getHomepageDraft(identity);
}

export async function reorderHomepageSections(
  identity: AuthenticatedIdentity,
  input: unknown,
): Promise<HomepageDraftView> {
  assertMarketingEnabled();
  assertMarketingPermission(
    identity.membership.role,
    PERMISSIONS.MARKETING_EDIT,
  );
  const { orderedIds } = parseReorderSections(input);
  const storeId = identity.membership.store.id;
  const prisma = getPrisma();
  const homepage = await ensureHomepage(storeId);

  const existingIds = new Set(homepage.sections.map((section) => section.id));
  if (
    orderedIds.length !== existingIds.size ||
    orderedIds.some((id) => !existingIds.has(id))
  ) {
    throw new ValidationError("Reorder list must include every section once");
  }

  await prisma.$transaction(
    orderedIds.map((id, index) =>
      prisma.homepageSection.update({
        where: { id },
        data: { sortOrder: index },
      }),
    ),
  );

  log.info({ storeId, count: orderedIds.length }, "Homepage sections reordered");
  return getHomepageDraft(identity);
}

export async function publishHomepage(
  identity: AuthenticatedIdentity,
): Promise<HomepageDraftView> {
  assertMarketingEnabled();
  assertMarketingPermission(
    identity.membership.role,
    PERMISSIONS.MARKETING_EDIT,
  );
  const storeId = identity.membership.store.id;
  const prisma = getPrisma();
  const homepage = await ensureHomepage(storeId);
  const sections = homepage.sections
    .map(toSectionView)
    .filter((section) => section.enabled);

  if (sections.length === 0) {
    throw new ValidationError("Enable at least one section before publishing");
  }

  await prisma.homepage.update({
    where: { id: homepage.id },
    data: {
      publishedAt: new Date(),
      publishedPayload: sections as unknown as Prisma.InputJsonValue,
    },
  });

  log.info(
    { storeId, sectionCount: sections.length },
    "Homepage published",
  );
  return getHomepageDraft(identity);
}

/**
 * Public published homepage (storefront). Falls back to default composition
 * when nothing has been published yet.
 */
export async function getPublishedHomepage(): Promise<PublishedHomepageView> {
  const store = await ensureDeploymentStore();
  const prisma = getPrisma();
  const homepage = await prisma.homepage.findUnique({
    where: { storeId: store.id },
  });

  if (
    homepage?.publishedPayload &&
    Array.isArray(homepage.publishedPayload) &&
    homepage.publishedPayload.length > 0
  ) {
    return {
      publishedAt: homepage.publishedAt?.toISOString() ?? null,
      sections: homepage.publishedPayload as HomepageSectionView[],
      isFallback: false,
    };
  }

  return {
    publishedAt: null,
    sections: [
      {
        id: "fallback-hero",
        type: "HERO",
        sortOrder: 0,
        enabled: true,
        content: defaultContentForType("HERO"),
        updatedAt: new Date(0).toISOString(),
      },
      {
        id: "fallback-products",
        type: "FEATURED_PRODUCTS",
        sortOrder: 1,
        enabled: true,
        content: defaultContentForType("FEATURED_PRODUCTS"),
        updatedAt: new Date(0).toISOString(),
      },
      {
        id: "fallback-categories",
        type: "CATEGORIES",
        sortOrder: 2,
        enabled: true,
        content: defaultContentForType("CATEGORIES"),
        updatedAt: new Date(0).toISOString(),
      },
    ],
    isFallback: true,
  };
}

export async function getHomepagePreview(
  identity: AuthenticatedIdentity,
): Promise<PublishedHomepageView> {
  const draft = await getHomepageDraft(identity);
  return {
    publishedAt: draft.publishedAt,
    sections: draft.sections.filter((section) => section.enabled),
    isFallback: false,
  };
}
