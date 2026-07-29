import type { AuthenticatedIdentity } from "@/features/identity/types";
import { updateUserProfile } from "@/features/identity/services/user.service";
import {
  defaultPreferencesView,
  toCustomerAddressView,
  toCustomerPreferencesView,
  toCustomerProfileView,
} from "@/features/customers/services/customer-mapper";
import type {
  CustomerAccountSummary,
  CustomerAddressView,
  CustomerPreferencesView,
  CustomerProfileView,
} from "@/features/customers/types";
import {
  parseAddressId,
  parseCustomerAddress,
  parseUpdatePreferences,
  parseUpdateProfile,
} from "@/features/customers/validation";
import { getPrisma } from "@/lib/db";
import { NotFoundError } from "@/lib/errors";
import { createLogger } from "@/lib/logging";

const log = createLogger("customers.service");

async function ensurePreferences(
  identity: AuthenticatedIdentity,
): Promise<CustomerPreferencesView> {
  const prisma = getPrisma();
  const existing = await prisma.customerPreference.findUnique({
    where: { userId: identity.user.id },
  });
  if (existing) {
    return toCustomerPreferencesView(existing);
  }

  const created = await prisma.customerPreference.create({
    data: {
      userId: identity.user.id,
      storeId: identity.membership.store.id,
    },
  });
  return toCustomerPreferencesView(created);
}

export async function getCustomerProfile(
  identity: AuthenticatedIdentity,
): Promise<CustomerProfileView> {
  const prisma = getPrisma();
  const user = await prisma.user.findUnique({
    where: { id: identity.user.id },
    select: { phone: true, createdAt: true },
  });
  return toCustomerProfileView(
    identity,
    user?.phone ?? identity.user.phone,
    user?.createdAt ?? null,
  );
}

/**
 * Update profile fields on the Better Auth user record.
 * Password changes use Better Auth client APIs (never plaintext in app tables).
 */
export async function updateCustomerProfile(
  identity: AuthenticatedIdentity,
  input: unknown,
): Promise<CustomerProfileView> {
  const data = parseUpdateProfile(input);

  const user = await updateUserProfile(identity.user.id, {
    firstName: data.firstName,
    lastName: data.lastName,
    phone: data.phone,
  });

  log.info({ userId: identity.user.id }, "Customer profile updated");

  return toCustomerProfileView(
    {
      ...identity,
      user: {
        ...identity.user,
        firstName: user.firstName,
        lastName: user.lastName,
        phone: user.phone,
        name: user.name,
        imageUrl: user.image,
      },
    },
    user.phone,
  );
}

export async function getAccountSummary(
  identity: AuthenticatedIdentity,
): Promise<CustomerAccountSummary> {
  const prisma = getPrisma();
  const storeId = identity.membership.store.id;
  const userId = identity.user.id;

  const [
    profile,
    addressCount,
    defaultShipping,
    preferences,
    recentOrderCount,
    activeOrderRecord,
    recentOrderRecords,
    productRecords,
  ] = await Promise.all([
    getCustomerProfile(identity),
    prisma.customerAddress.count({ where: { userId, storeId } }),
    prisma.customerAddress.findFirst({
      where: { userId, storeId, isDefaultShipping: true },
      select: {
        id: true,
        label: true,
        city: true,
        state: true,
        isDefaultShipping: true,
      },
    }),
    ensurePreferences(identity),
    prisma.order.count({
      where: {
        storeId,
        OR: [
          { userId },
          ...(identity.user.email
            ? [
                {
                  email: {
                    equals: identity.user.email,
                    mode: "insensitive" as const,
                  },
                },
              ]
            : []),
        ],
      },
    }),
    prisma.order.findFirst({
      where: {
        storeId,
        status: {
          in: ["PENDING_PAYMENT", "PAID", "FULFILLING", "SHIPPED"],
        },
        OR: [
          { userId },
          ...(identity.user.email
            ? [
                {
                  email: {
                    equals: identity.user.email,
                    mode: "insensitive" as const,
                  },
                },
              ]
            : []),
        ],
      },
      orderBy: { createdAt: "desc" },
      include: {
        items: {
          orderBy: { createdAt: "asc" },
          take: 1,
          select: { productName: true, productSlug: true, imageUrl: true },
        },
        _count: { select: { items: true } },
      },
    }),
    prisma.order.findMany({
      where: {
        storeId,
        OR: [
          { userId },
          ...(identity.user.email
            ? [
                {
                  email: {
                    equals: identity.user.email,
                    mode: "insensitive" as const,
                  },
                },
              ]
            : []),
        ],
      },
      orderBy: { createdAt: "desc" },
      take: 3,
      include: {
        items: {
          orderBy: { createdAt: "asc" },
          take: 1,
          select: { productName: true, imageUrl: true },
        },
        _count: { select: { items: true } },
      },
    }),
    prisma.product.findMany({
      where: { storeId, status: "ACTIVE" },
      orderBy: { updatedAt: "desc" },
      take: 4,
      include: {
        variants: {
          orderBy: { createdAt: "asc" },
          select: {
            id: true,
            priceAmount: true,
            compareAtAmount: true,
            isDefault: true,
          },
        },
        images: {
          orderBy: { sortOrder: "asc" },
          select: { id: true, url: true, isPrimary: true },
        },
      },
    }),
  ]);

  return {
    profile,
    addressCount,
    defaultShippingAddress: defaultShipping ?? null,
    preferences,
    recentOrderCount,
    recentOrders: recentOrderRecords.map((order) => ({
      id: order.id,
      orderNumber: order.orderNumber,
      status: order.status,
      totalAmount: order.totalAmount,
      currency: order.currency,
      itemCount: order._count.items,
      productName: order.items[0]?.productName ?? null,
      imageUrl: order.items[0]?.imageUrl ?? null,
      createdAt: order.createdAt.toISOString(),
    })),
    recommendedProducts: productRecords.map((product) => {
      const defaultVariant =
        product.variants.find((variant) => variant.isDefault) ??
        product.variants[0];
      const primaryImage =
        product.images.find((image) => image.isPrimary) ?? product.images[0];

      return {
        id: product.id,
        name: product.name,
        slug: product.slug,
        priceAmount: defaultVariant?.priceAmount ?? 0,
        compareAtAmount: defaultVariant?.compareAtAmount ?? null,
        imageUrl: primaryImage?.url ?? null,
      };
    }),
    activeOrder: activeOrderRecord
      ? {
          id: activeOrderRecord.id,
          orderNumber: activeOrderRecord.orderNumber,
          status: activeOrderRecord.status,
          itemCount: activeOrderRecord._count.items,
          totalAmount: activeOrderRecord.totalAmount,
          currency: activeOrderRecord.currency,
          productName: activeOrderRecord.items[0]?.productName ?? null,
          productSlug: activeOrderRecord.items[0]?.productSlug ?? null,
          imageUrl: activeOrderRecord.items[0]?.imageUrl ?? null,
          estimatedDelivery:
            activeOrderRecord.estimatedDeliveryMaxAt?.toISOString() ??
            activeOrderRecord.estimatedDeliveryMinAt?.toISOString() ??
            null,
        }
      : null,
  };
}

export async function listCustomerAddresses(
  identity: AuthenticatedIdentity,
): Promise<CustomerAddressView[]> {
  const prisma = getPrisma();
  const records = await prisma.customerAddress.findMany({
    where: {
      userId: identity.user.id,
      storeId: identity.membership.store.id,
    },
    orderBy: [
      { isDefaultShipping: "desc" },
      { isDefaultBilling: "desc" },
      { updatedAt: "desc" },
    ],
  });
  return records.map(toCustomerAddressView);
}

export async function getCustomerAddress(
  identity: AuthenticatedIdentity,
  addressIdInput: unknown,
): Promise<CustomerAddressView> {
  const addressId = parseAddressId(addressIdInput);
  const prisma = getPrisma();
  const record = await prisma.customerAddress.findFirst({
    where: {
      id: addressId,
      userId: identity.user.id,
      storeId: identity.membership.store.id,
    },
  });
  if (!record) {
    throw new NotFoundError("Address not found");
  }
  return toCustomerAddressView(record);
}

async function clearDefaultFlags(
  userId: string,
  storeId: string,
  flags: { shipping?: boolean; billing?: boolean },
  exceptId?: string,
): Promise<void> {
  const prisma = getPrisma();
  if (flags.shipping) {
    await prisma.customerAddress.updateMany({
      where: {
        userId,
        storeId,
        isDefaultShipping: true,
        ...(exceptId ? { id: { not: exceptId } } : {}),
      },
      data: { isDefaultShipping: false },
    });
  }
  if (flags.billing) {
    await prisma.customerAddress.updateMany({
      where: {
        userId,
        storeId,
        isDefaultBilling: true,
        ...(exceptId ? { id: { not: exceptId } } : {}),
      },
      data: { isDefaultBilling: false },
    });
  }
}

export async function createCustomerAddress(
  identity: AuthenticatedIdentity,
  input: unknown,
): Promise<CustomerAddressView> {
  const data = parseCustomerAddress(input);
  const prisma = getPrisma();
  const userId = identity.user.id;
  const storeId = identity.membership.store.id;

  const count = await prisma.customerAddress.count({
    where: { userId, storeId },
  });
  const makeDefaultShipping = data.isDefaultShipping || count === 0;
  const makeDefaultBilling = data.isDefaultBilling || count === 0;

  if (makeDefaultShipping || makeDefaultBilling) {
    await clearDefaultFlags(userId, storeId, {
      shipping: makeDefaultShipping,
      billing: makeDefaultBilling,
    });
  }

  const record = await prisma.customerAddress.create({
    data: {
      userId,
      storeId,
      label: data.label ?? null,
      fullName: data.fullName,
      line1: data.line1,
      line2: data.line2 ?? null,
      city: data.city,
      state: data.state,
      postalCode: data.postalCode,
      country: data.country,
      phone: data.phone ?? null,
      isDefaultShipping: makeDefaultShipping,
      isDefaultBilling: makeDefaultBilling,
    },
  });

  log.info({ userId, addressId: record.id }, "Customer address created");
  return toCustomerAddressView(record);
}

export async function updateCustomerAddress(
  identity: AuthenticatedIdentity,
  addressIdInput: unknown,
  input: unknown,
): Promise<CustomerAddressView> {
  const addressId = parseAddressId(addressIdInput);
  const data = parseCustomerAddress(input);
  const prisma = getPrisma();
  const userId = identity.user.id;
  const storeId = identity.membership.store.id;

  const existing = await prisma.customerAddress.findFirst({
    where: { id: addressId, userId, storeId },
  });
  if (!existing) {
    throw new NotFoundError("Address not found");
  }

  if (data.isDefaultShipping || data.isDefaultBilling) {
    await clearDefaultFlags(
      userId,
      storeId,
      {
        shipping: data.isDefaultShipping,
        billing: data.isDefaultBilling,
      },
      addressId,
    );
  }

  const record = await prisma.customerAddress.update({
    where: { id: addressId },
    data: {
      label: data.label ?? null,
      fullName: data.fullName,
      line1: data.line1,
      line2: data.line2 ?? null,
      city: data.city,
      state: data.state,
      postalCode: data.postalCode,
      country: data.country,
      phone: data.phone ?? null,
      isDefaultShipping: data.isDefaultShipping,
      isDefaultBilling: data.isDefaultBilling,
    },
  });

  log.info({ userId, addressId }, "Customer address updated");
  return toCustomerAddressView(record);
}

export async function deleteCustomerAddress(
  identity: AuthenticatedIdentity,
  addressIdInput: unknown,
): Promise<void> {
  const addressId = parseAddressId(addressIdInput);
  const prisma = getPrisma();
  const userId = identity.user.id;
  const storeId = identity.membership.store.id;

  const existing = await prisma.customerAddress.findFirst({
    where: { id: addressId, userId, storeId },
  });
  if (!existing) {
    throw new NotFoundError("Address not found");
  }

  await prisma.customerAddress.delete({ where: { id: addressId } });

  if (existing.isDefaultShipping || existing.isDefaultBilling) {
    const next = await prisma.customerAddress.findFirst({
      where: { userId, storeId },
      orderBy: { updatedAt: "desc" },
    });
    if (next) {
      await prisma.customerAddress.update({
        where: { id: next.id },
        data: {
          isDefaultShipping:
            existing.isDefaultShipping || next.isDefaultShipping,
          isDefaultBilling: existing.isDefaultBilling || next.isDefaultBilling,
        },
      });
    }
  }

  log.info({ userId, addressId }, "Customer address deleted");
}

export async function getCustomerPreferences(
  identity: AuthenticatedIdentity,
): Promise<CustomerPreferencesView> {
  return ensurePreferences(identity);
}

export async function updateCustomerPreferences(
  identity: AuthenticatedIdentity,
  input: unknown,
): Promise<CustomerPreferencesView> {
  const data = parseUpdatePreferences(input);
  const prisma = getPrisma();

  const record = await prisma.customerPreference.upsert({
    where: { userId: identity.user.id },
    create: {
      userId: identity.user.id,
      storeId: identity.membership.store.id,
      marketingEmails: data.marketingEmails,
      orderEmails: data.orderEmails,
      smsUpdates: data.smsUpdates,
      inAppOrders: data.inAppOrders,
      inAppMarketing: data.inAppMarketing,
      whatsappUpdates: data.whatsappUpdates,
      adminOrderAlerts: data.adminOrderAlerts,
      preferredLocale: data.preferredLocale,
      preferredCurrency: data.preferredCurrency,
    },
    update: {
      marketingEmails: data.marketingEmails,
      orderEmails: data.orderEmails,
      smsUpdates: data.smsUpdates,
      inAppOrders: data.inAppOrders,
      inAppMarketing: data.inAppMarketing,
      whatsappUpdates: data.whatsappUpdates,
      adminOrderAlerts: data.adminOrderAlerts,
      preferredLocale: data.preferredLocale,
      preferredCurrency: data.preferredCurrency,
    },
  });

  log.info({ userId: identity.user.id }, "Customer preferences updated");
  return toCustomerPreferencesView(record);
}

export function emptyPreferencesFallback(): CustomerPreferencesView {
  return defaultPreferencesView();
}
