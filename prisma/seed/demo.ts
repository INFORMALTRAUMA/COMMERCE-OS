import type { Prisma, PrismaClient } from "../../generated/prisma/client";
import { toBannerView } from "../../features/marketing/services/banner-defaults";
import {
  buildNavTree,
  snapshotTree,
} from "../../features/navigation/services/navigation-defaults";
import type { BannerPlacement } from "../../features/marketing/types";
import { toSpotlightItemView } from "../../features/marketing/services/spotlight-defaults";
import type { SpotlightAudience } from "../../features/marketing/types/spotlight";
import { spotlightConfig } from "../../config/spotlight.config";
import type { NavItemSeed, ProductSeed } from "../../mock-data";
import {
  banners,
  brandTheme,
  buildInventorySeeds,
  categories,
  customers,
  DEMO_BRAND,
  homepageSections,
  highVolumeProducts,
  navigation,
  notifications,
  orders,
  products,
  promotions,
  spotlights,
  storeSettings,
  warehouse,
} from "../../mock-data";

/** Demo list price when seed omits compare-at — ~25% above sell. */
function demoCompareAtAmount(
  priceAmount: number,
  compareAtAmount?: number | null,
): number {
  if (compareAtAmount != null && compareAtAmount > priceAmount) {
    return compareAtAmount;
  }
  return Math.round((priceAmount * 1.25) / 100) * 100;
}
type IdMaps = {
  categories: Map<string, string>;
  products: Map<string, string>;
  variants: Map<string, { id: string; productId: string; priceAmount: number; name: string; sku: string | null; imageUrl: string | null }>;
  users: Map<string, string>;
  promotions: Map<string, string>;
};

async function upsertCategoryTree(prisma: PrismaClient, storeId: string) {
  const bySlug = new Map<string, string>();
  const roots = categories.filter((c) => !c.parentSlug);
  const children = categories.filter((c) => c.parentSlug);

  for (const category of [...roots, ...children]) {
    const parentId = category.parentSlug
      ? bySlug.get(category.parentSlug) ?? null
      : null;
    const row = await prisma.category.upsert({
      where: { storeId_slug: { storeId, slug: category.slug } },
      create: {
        storeId,
        slug: category.slug,
        name: category.name,
        description: category.description,
        parentId,
        sortOrder: category.sortOrder,
        isActive: category.isActive,
        imageUrl: category.imageUrl,
        imageAlt: category.imageAlt,
      },
      update: {
        name: category.name,
        description: category.description,
        parentId,
        sortOrder: category.sortOrder,
        isActive: category.isActive,
        imageUrl: category.imageUrl,
        imageAlt: category.imageAlt,
      },
    });
    bySlug.set(category.slug, row.id);
  }
  return bySlug;
}

async function seedProduct(
  prisma: PrismaClient,
  storeId: string,
  product: ProductSeed,
  categoryIds: Map<string, string>,
  variantMap: IdMaps["variants"],
) {
  const row = await prisma.product.upsert({
    where: { storeId_slug: { storeId, slug: product.slug } },
    create: {
      storeId,
      slug: product.slug,
      name: product.name,
      description: product.description,
      status: product.status,
    },
    update: {
      name: product.name,
      description: product.description,
      status: product.status,
    },
  });

  await prisma.productCategory.deleteMany({ where: { productId: row.id } });
  for (const slug of product.categorySlugs) {
    const categoryId = categoryIds.get(slug);
    if (!categoryId) continue;
    await prisma.productCategory.create({
      data: { productId: row.id, categoryId },
    });
  }

  const existingVariants = await prisma.productVariant.findMany({
    where: { productId: row.id },
  });

  const primaryImageUrl: string | null = product.images[0]?.url ?? null;

  for (const variant of product.variants) {
    const found = existingVariants.find((v) => v.sku === variant.sku);
    const saved = found
      ? await prisma.productVariant.update({
          where: { id: found.id },
          data: {
            name: variant.name,
            priceAmount: variant.priceAmount,
            compareAtAmount: demoCompareAtAmount(
              variant.priceAmount,
              variant.compareAtAmount,
            ),
            isDefault: variant.isDefault,
          },
        })
      : await prisma.productVariant.create({
          data: {
            productId: row.id,
            sku: variant.sku,
            name: variant.name,
            priceAmount: variant.priceAmount,
            compareAtAmount: demoCompareAtAmount(
              variant.priceAmount,
              variant.compareAtAmount,
            ),
            isDefault: variant.isDefault,
          },
        });
    variantMap.set(variant.sku, {
      id: saved.id,
      productId: row.id,
      priceAmount: saved.priceAmount,
      name: saved.name,
      sku: saved.sku,
      imageUrl: primaryImageUrl,
    });
  }

  // Replace images via media assets (CDN URLs — no binary upload)
  const oldImages = await prisma.productImage.findMany({
    where: { productId: row.id },
    select: { id: true, mediaAssetId: true },
  });
  if (oldImages.length > 0) {
    await prisma.productImage.deleteMany({ where: { productId: row.id } });
    await prisma.mediaAsset.deleteMany({
      where: { id: { in: oldImages.map((i) => i.mediaAssetId) } },
    });
  }

  for (const [index, image] of product.images.entries()) {
    const asset = await prisma.mediaAsset.create({
      data: {
        storeId,
        entityType: "PRODUCT",
        productId: row.id,
        alt: image.alt,
        originalFilename: `${product.slug}-${index}.jpg`,
        mimeType: "image/jpeg",
        byteSize: 180_000,
        width: 1000,
        height: 1000,
        sortOrder: index,
        isPrimary: image.isPrimary ?? index === 0,
        variants: {
          create: {
            kind: "ORIGINAL",
            storageKey: `seed/products/${product.slug}/${index}.jpg`,
            url: image.url,
            width: 1000,
            height: 1000,
            byteSize: 180_000,
            mimeType: "image/jpeg",
          },
        },
      },
    });
    await prisma.productImage.create({
      data: {
        productId: row.id,
        mediaAssetId: asset.id,
        url: image.url,
        storageKey: `seed/products/${product.slug}/${index}.jpg`,
        alt: image.alt,
        sortOrder: index,
        isPrimary: image.isPrimary ?? index === 0,
      },
    });
  }

  return row.id;
}

async function seedInventory(
  prisma: PrismaClient,
  storeId: string,
  variantMap: IdMaps["variants"],
) {
  const wh = await prisma.warehouse.upsert({
    where: { storeId_code: { storeId, code: warehouse.code } },
    create: {
      storeId,
      code: warehouse.code,
      name: warehouse.name,
      isDefault: warehouse.isDefault,
      isActive: warehouse.isActive,
    },
    update: {
      name: warehouse.name,
      isDefault: warehouse.isDefault,
      isActive: warehouse.isActive,
    },
  });

  for (const item of buildInventorySeeds()) {
    const variant = variantMap.get(item.variantSku);
    if (!variant) continue;
    await prisma.inventoryItem.upsert({
      where: {
        warehouseId_variantId: {
          warehouseId: wh.id,
          variantId: variant.id,
        },
      },
      create: {
        storeId,
        warehouseId: wh.id,
        variantId: variant.id,
        onHand: item.onHand,
        reserved: item.reserved ?? 0,
        lowStockThreshold: item.lowStockThreshold ?? null,
        trackInventory: item.trackInventory ?? true,
      },
      update: {
        onHand: item.onHand,
        reserved: item.reserved ?? 0,
        lowStockThreshold: item.lowStockThreshold ?? null,
        trackInventory: item.trackInventory ?? true,
      },
    });
  }
}

async function seedCustomers(prisma: PrismaClient, storeId: string) {
  const { hashPassword } = await import("better-auth/crypto");
  const passwordHash = await hashPassword("Password123!");
  const users = new Map<string, string>();

  for (const customer of customers) {
    const name =
      `${customer.firstName} ${customer.lastName}`.trim() || customer.email;

    const user = await prisma.user.upsert({
      where: { email: customer.email },
      create: {
        name,
        email: customer.email,
        emailVerified: true,
        firstName: customer.firstName,
        lastName: customer.lastName,
        phone: customer.phone ?? null,
        image: customer.imageUrl ?? null,
      },
      update: {
        name,
        firstName: customer.firstName,
        lastName: customer.lastName,
        phone: customer.phone ?? null,
        image: customer.imageUrl ?? null,
        emailVerified: true,
      },
    });
    users.set(customer.seedKey, user.id);

    const existingCredential = await prisma.account.findFirst({
      where: { userId: user.id, providerId: "credential" },
    });

    if (!existingCredential) {
      await prisma.account.create({
        data: {
          userId: user.id,
          accountId: user.id,
          providerId: "credential",
          password: passwordHash,
        },
      });
    }

    await prisma.storeMembership.upsert({
      where: { userId: user.id },
      create: {
        userId: user.id,
        storeId,
        role: customer.role,
      },
      update: {
        storeId,
        role: customer.role,
      },
    });

    await prisma.customerAddress.deleteMany({
      where: { storeId, userId: user.id },
    });
    for (const address of customer.addresses) {
      await prisma.customerAddress.create({
        data: {
          storeId,
          userId: user.id,
          label: address.label ?? null,
          fullName: address.fullName,
          line1: address.line1,
          line2: address.line2 ?? null,
          city: address.city,
          state: address.state,
          postalCode: address.postalCode,
          country: address.country,
          phone: address.phone ?? null,
          isDefaultShipping: address.isDefaultShipping ?? false,
          isDefaultBilling: address.isDefaultBilling ?? false,
        },
      });
    }

    if (customer.preferences) {
      await prisma.customerPreference.upsert({
        where: { userId: user.id },
        create: {
          storeId,
          userId: user.id,
          marketingEmails: customer.preferences.marketingEmails ?? true,
          orderEmails: customer.preferences.orderEmails ?? true,
          smsUpdates: customer.preferences.smsUpdates ?? false,
          inAppOrders: customer.preferences.inAppOrders ?? true,
          inAppMarketing: customer.preferences.inAppMarketing ?? false,
        },
        update: {
          marketingEmails: customer.preferences.marketingEmails ?? true,
          orderEmails: customer.preferences.orderEmails ?? true,
          smsUpdates: customer.preferences.smsUpdates ?? false,
          inAppOrders: customer.preferences.inAppOrders ?? true,
          inAppMarketing: customer.preferences.inAppMarketing ?? false,
        },
      });
    }
  }
  return users;
}

async function seedPromotions(
  prisma: PrismaClient,
  storeId: string,
  categoryIds: Map<string, string>,
  productIds: Map<string, string>,
) {
  const promoIds = new Map<string, string>();
  for (const promo of promotions) {
    const existing = promo.couponCode
      ? await prisma.coupon.findUnique({
          where: { storeId_code: { storeId, code: promo.couponCode } },
          include: { promotion: true },
        })
      : null;

    const data = {
      name: promo.name,
      description: promo.description,
      kind: promo.kind,
      status: promo.status,
      discountType: promo.discountType,
      discountValue: promo.discountValue,
      maxDiscountAmount: promo.maxDiscountAmount ?? null,
      minSubtotalAmount: promo.minSubtotalAmount ?? null,
      usageLimit: promo.usageLimit ?? null,
      perCustomerLimit: promo.perCustomerLimit ?? null,
      startsAt: promo.startsAt ? new Date(promo.startsAt) : null,
      endsAt: promo.endsAt ? new Date(promo.endsAt) : null,
    };

    const promotion = existing
      ? await prisma.promotion.update({
          where: { id: existing.promotionId },
          data,
        })
      : await prisma.promotion.create({
          data: { storeId, ...data },
        });

    if (promo.couponCode) {
      await prisma.coupon.upsert({
        where: { storeId_code: { storeId, code: promo.couponCode } },
        create: {
          storeId,
          promotionId: promotion.id,
          code: promo.couponCode,
        },
        update: { promotionId: promotion.id },
      });
      promoIds.set(promo.couponCode, promotion.id);
    }

    await prisma.promotionTarget.deleteMany({
      where: { promotionId: promotion.id },
    });
    if (promo.targetType === "ALL") {
      await prisma.promotionTarget.create({
        data: { promotionId: promotion.id, targetType: "ALL" },
      });
    } else if (promo.targetType === "CATEGORY") {
      for (const slug of promo.targetSlugs ?? []) {
        const categoryId = categoryIds.get(slug);
        if (!categoryId) continue;
        await prisma.promotionTarget.create({
          data: {
            promotionId: promotion.id,
            targetType: "CATEGORY",
            categoryId,
          },
        });
      }
    } else if (promo.targetType === "PRODUCT") {
      for (const slug of promo.targetSlugs ?? []) {
        const productId = productIds.get(slug);
        if (!productId) continue;
        await prisma.promotionTarget.create({
          data: {
            promotionId: promotion.id,
            targetType: "PRODUCT",
            productId,
          },
        });
      }
    }
  }
  return promoIds;
}

function resolveHomepageContent(
  type: string,
  content: Record<string, unknown>,
  maps: IdMaps,
): Prisma.InputJsonValue {
  if (type === "FEATURED_PRODUCTS") {
    const slugs = (content.productSlugs as string[] | undefined) ?? [];
    const productIds = slugs
      .map((slug) => maps.products.get(slug))
      .filter((id): id is string => Boolean(id));
    return {
      title: String(content.title ?? ""),
      subtitle:
        content.subtitle == null ? null : String(content.subtitle),
      productIds,
      limit: Number(content.limit ?? productIds.length),
    };
  }
  if (type === "CATEGORIES") {
    const slugs = (content.categorySlugs as string[] | undefined) ?? [];
    const categoryIds = slugs
      .map((slug) => maps.categories.get(slug))
      .filter((id): id is string => Boolean(id));
    return {
      title: String(content.title ?? ""),
      subtitle:
        content.subtitle == null ? undefined : String(content.subtitle),
      categoryIds,
      limit: Number(content.limit ?? categoryIds.length),
    };
  }
  if (type === "PROMO") {
    return {
      title: String(content.title ?? ""),
      body: String(content.body ?? ""),
      ctaLabel: content.ctaLabel == null ? undefined : String(content.ctaLabel),
      ctaHref: content.ctaHref == null ? undefined : String(content.ctaHref),
      tone: String(content.tone ?? "primary"),
      imageUrl: content.imageUrl == null ? null : String(content.imageUrl),
    };
  }
  return JSON.parse(JSON.stringify(content)) as Prisma.InputJsonValue;
}

async function seedHomepage(prisma: PrismaClient, storeId: string, maps: IdMaps) {
  const homepage = await prisma.homepage.upsert({
    where: { storeId },
    create: { storeId },
    update: {},
  });
  await prisma.homepageSection.deleteMany({ where: { homepageId: homepage.id } });
  for (const section of homepageSections) {
    await prisma.homepageSection.create({
      data: {
        homepageId: homepage.id,
        type: section.type,
        sortOrder: section.sortOrder,
        enabled: section.enabled,
        content: resolveHomepageContent(section.type, section.content, maps),
      },
    });
  }
  // The storefront reads publishedPayload, not draft sections — snapshot them.
  const created = await prisma.homepageSection.findMany({
    where: { homepageId: homepage.id },
    orderBy: { sortOrder: "asc" },
  });

  await prisma.homepage.update({
    where: { id: homepage.id },
    data: {
      publishedAt: new Date(),
      publishedPayload: created
        .filter((section) => section.enabled)
        .map((section) => ({
          id: section.id,
          type: section.type,
          sortOrder: section.sortOrder,
          enabled: section.enabled,
          content: section.content,
          updatedAt: section.updatedAt.toISOString(),
        })) as unknown as Prisma.InputJsonValue,
    },
  });
}

async function seedBanners(prisma: PrismaClient, storeId: string) {
  const board = await prisma.bannerBoard.upsert({
    where: { storeId },
    create: { storeId },
    update: {},
  });
  await prisma.banner.deleteMany({ where: { bannerBoardId: board.id } });
  for (const banner of banners) {
    await prisma.banner.create({
      data: {
        bannerBoardId: board.id,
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
        startsAt: banner.startsAt ? new Date(banner.startsAt) : null,
        endsAt: banner.endsAt ? new Date(banner.endsAt) : null,
      },
    });
  }
  const created = await prisma.banner.findMany({
    where: { bannerBoardId: board.id },
    orderBy: { sortOrder: "asc" },
  });

  await prisma.bannerBoard.update({
    where: { id: board.id },
    data: {
      publishedAt: new Date(),
      publishedPayload: created
        .filter((banner) => banner.enabled)
        .map((banner) =>
          toBannerView({
            ...banner,
            placement: banner.placement as BannerPlacement,
          }),
        ) as unknown as Prisma.InputJsonValue,
    },
  });
}

async function seedSpotlights(prisma: PrismaClient, storeId: string) {
  const board = await prisma.spotlightBoard.upsert({
    where: { storeId },
    create: {
      storeId,
      rotationMs: spotlightConfig.defaultRotationMs,
    },
    update: {},
  });
  await prisma.spotlightItem.deleteMany({
    where: { spotlightBoardId: board.id },
  });
  for (const item of spotlights) {
    await prisma.spotlightItem.create({
      data: {
        spotlightBoardId: board.id,
        name: item.name,
        eyebrow: item.eyebrow,
        headline: item.headline,
        description: item.description,
        ctaLabel: item.ctaLabel,
        ctaHref: item.ctaHref,
        iconKey: item.iconKey,
        backgroundTone: item.backgroundTone,
        textTone: item.textTone,
        audience: item.audience as SpotlightAudience,
        priority: item.priority,
        sortOrder: item.sortOrder,
        enabled: item.enabled,
        startsAt: item.startsAt ? new Date(item.startsAt) : null,
        endsAt: item.endsAt ? new Date(item.endsAt) : null,
        showCountdown: item.showCountdown,
      },
    });
  }
  const created = await prisma.spotlightItem.findMany({
    where: { spotlightBoardId: board.id },
    orderBy: [{ priority: "desc" }, { sortOrder: "asc" }],
  });
  await prisma.spotlightBoard.update({
    where: { id: board.id },
    data: {
      publishedAt: new Date(),
      publishedPayload: {
        rotationMs: spotlightConfig.defaultRotationMs,
        items: created
          .filter((item) => item.enabled)
          .map((item) => toSpotlightItemView(item)),
      } as unknown as Prisma.InputJsonValue,
    },
  });
}

async function insertNavItems(
  prisma: PrismaClient,
  menuId: string,
  items: NavItemSeed[],
  parentId: string | null = null,
) {
  for (const item of items) {
    const row = await prisma.navigationItem.create({
      data: {
        menuId,
        parentId,
        label: item.label,
        href: item.href,
        sortOrder: item.sortOrder,
        visible: item.visible,
        openInNewTab: item.openInNewTab ?? false,
        iconKey: item.iconKey ?? null,
      },
    });
    if (item.children?.length) {
      await insertNavItems(prisma, menuId, item.children, row.id);
    }
  }
}

async function seedNavigation(prisma: PrismaClient, storeId: string) {
  for (const [placement, items] of Object.entries(navigation) as Array<
    [keyof typeof navigation, NavItemSeed[]]
  >) {
    const menu = await prisma.navigationMenu.upsert({
      where: { storeId_placement: { storeId, placement } },
      create: { storeId, placement },
      update: {},
    });
    await prisma.navigationItem.deleteMany({ where: { menuId: menu.id } });
    await insertNavItems(prisma, menu.id, items);

    const created = await prisma.navigationItem.findMany({
      where: { menuId: menu.id },
    });

    await prisma.navigationMenu.update({
      where: { id: menu.id },
      data: {
        publishedAt: new Date(),
        publishedPayload: snapshotTree(
          buildNavTree(created),
        ) as unknown as Prisma.InputJsonValue,
      },
    });
  }
}

async function seedOrders(
  prisma: PrismaClient,
  storeId: string,
  maps: IdMaps,
) {
  for (const order of orders) {
    const existing = await prisma.order.findFirst({
      where: { storeId, orderNumber: order.orderNumber },
    });
    if (existing) continue;

    const lines = order.lines
      .map((line) => {
        const variant = maps.variants.get(line.variantSku);
        const productId = maps.products.get(line.productSlug);
        if (!variant || !productId) return null;
        return {
          productId,
          variantId: variant.id,
          productName:
            products.find((p) => p.slug === line.productSlug)?.name ??
            line.productSlug,
          productSlug: line.productSlug,
          variantName: variant.name,
          sku: variant.sku,
          quantity: line.quantity,
          unitPriceAmount: variant.priceAmount,
          lineTotalAmount: variant.priceAmount * line.quantity,
          imageUrl: variant.imageUrl,
        };
      })
      .filter((line): line is NonNullable<typeof line> => Boolean(line));

    if (lines.length === 0) continue;

    const subtotalAmount = lines.reduce((sum, line) => sum + line.lineTotalAmount, 0);
    const totalAmount =
      subtotalAmount +
      order.shippingAmount +
      order.taxAmount -
      order.discountAmount;

    const userId = order.customerSeedKey
      ? maps.users.get(order.customerSeedKey) ?? null
      : null;

    const created = await prisma.order.create({
      data: {
        storeId,
        userId,
        orderNumber: order.orderNumber,
        status: order.status,
        paymentStatus: order.paymentStatus,
        paymentProvider: order.paymentProvider ?? null,
        currency: order.currency,
        subtotalAmount,
        shippingAmount: order.shippingAmount,
        taxAmount: order.taxAmount,
        discountAmount: order.discountAmount,
        couponCode: order.couponCode ?? null,
        totalAmount: Math.max(0, totalAmount),
        shippingMethodId: order.shippingMethodId,
        shippingMethodLabel: order.shippingMethodLabel,
        email: order.email,
        phone: order.phone ?? null,
        shippingFullName: order.shipping.fullName,
        shippingLine1: order.shipping.line1,
        shippingLine2: order.shipping.line2 ?? null,
        shippingCity: order.shipping.city,
        shippingState: order.shipping.state,
        shippingPostalCode: order.shipping.postalCode,
        shippingCountry: order.shipping.country,
        billingSameAsShipping: order.billingSameAsShipping,
        customerNote: order.customerNote ?? null,
        createdAt: new Date(order.placedAt),
        items: { create: lines },
      },
    });

    if (order.shipment) {
      await prisma.shipment.create({
        data: {
          storeId,
          orderId: created.id,
          provider: "manual",
          carrier: order.shipment.carrier,
          trackingNumber: order.shipment.trackingNumber,
          status: order.shipment.status,
        },
      });
    }
  }
}

async function seedNotifications(
  prisma: PrismaClient,
  storeId: string,
  users: Map<string, string>,
) {
  const existing = await prisma.notification.count({ where: { storeId } });
  if (existing > 0) return;

  for (const note of notifications) {
    const userId = note.recipientSeedKey
      ? users.get(note.recipientSeedKey) ?? null
      : null;
    await prisma.notification.create({
      data: {
        storeId,
        userId,
        audience: note.audience,
        category: note.category,
        type: note.type,
        title: note.title,
        body: note.body,
        href: note.href ?? null,
        readAt: note.read ? new Date(note.createdAt) : null,
        createdAt: new Date(note.createdAt),
        deliveries: {
          create: {
            channel: "IN_APP",
            status: "SENT",
            sentAt: new Date(note.createdAt),
          },
        },
      },
    });
  }
}

/**
 * Apply Kiln & Cotton mock-data into the deployment store.
 */
export async function seedDemoCatalog(
  prisma: PrismaClient,
  storeId: string,
): Promise<{ productCount: number; orderCount: number }> {
  if (process.env.DEMO_OVERWRITE_STORE_NAME === "true") {
    await prisma.store.update({
      where: { id: storeId },
      data: { name: DEMO_BRAND.name },
    });
  }

  await prisma.storeSettings.upsert({
    where: { storeId },
    create: { storeId, ...storeSettings },
    update: { ...storeSettings },
  });

  await prisma.storeBrandTheme.upsert({
    where: { storeId },
    create: { storeId, ...brandTheme },
    update: { ...brandTheme },
  });

  const categoryIds = await upsertCategoryTree(prisma, storeId);
  const productIds = new Map<string, string>();
  const variantMap: IdMaps["variants"] = new Map();

  const catalog: ProductSeed[] = [...products];
  if (process.env.SEED_HIGH_VOLUME === "true") {
    catalog.push(...highVolumeProducts);
  }

  for (const product of catalog) {
    const id = await seedProduct(
      prisma,
      storeId,
      product,
      categoryIds,
      variantMap,
    );
    productIds.set(product.slug, id);
  }

  await seedInventory(prisma, storeId, variantMap);
  const users = await seedCustomers(prisma, storeId);
  await seedPromotions(prisma, storeId, categoryIds, productIds);

  const maps: IdMaps = {
    categories: categoryIds,
    products: productIds,
    variants: variantMap,
    users,
    promotions: new Map(),
  };

  await seedHomepage(prisma, storeId, maps);
  await seedBanners(prisma, storeId);
  await seedSpotlights(prisma, storeId);
  await seedNavigation(prisma, storeId);
  await seedOrders(prisma, storeId, maps);
  await seedNotifications(prisma, storeId, users);

  const orderCount = await prisma.order.count({ where: { storeId } });
  return { productCount: catalog.length, orderCount };
}
