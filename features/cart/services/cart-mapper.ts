import type { Prisma } from "@/generated/prisma/client";

export const cartItemInclude = {
  product: {
    select: {
      id: true,
      name: true,
      slug: true,
      status: true,
      images: {
        orderBy: { sortOrder: "asc" as const },
        select: { url: true, isPrimary: true },
      },
    },
  },
  variant: {
    select: {
      id: true,
      name: true,
      sku: true,
      priceAmount: true,
      compareAtAmount: true,
      productId: true,
    },
  },
} satisfies Prisma.CartItemInclude;

export type CartItemRecord = Prisma.CartItemGetPayload<{
  include: typeof cartItemInclude;
}>;

export const cartWithItemsInclude = {
  items: {
    include: cartItemInclude,
    orderBy: { createdAt: "asc" as const },
  },
} satisfies Prisma.CartInclude;

export type CartRecord = Prisma.CartGetPayload<{
  include: typeof cartWithItemsInclude;
}>;
