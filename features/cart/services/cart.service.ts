import { cartConfig } from "@/config/cart.config";
import {
  calculateCartTotals,
  lineTotal,
} from "@/features/cart/lib/calculations";
import {
  clearGuestToken,
  createGuestToken,
  readGuestToken,
  writeGuestToken,
} from "@/features/cart/lib/guest-cookie";
import {
  cartWithItemsInclude,
  type CartItemRecord,
  type CartRecord,
} from "@/features/cart/services/cart-mapper";
import type { CartLineView, CartView } from "@/features/cart/types";
import {
  parseAddCartItem,
  parseMigrateCartItems,
  parseUpdateCartItem,
} from "@/features/cart/validation";
import { getAuthenticatedIdentity } from "@/features/identity/services";
import { ensureDeploymentStore } from "@/features/identity/services/store.service";
import { getPublicVariantAvailability } from "@/features/inventory/services";
import { getPrisma } from "@/lib/db";
import { NotFoundError, ValidationError } from "@/lib/errors";
import { createLogger } from "@/lib/logging";

const log = createLogger("cart.service");

type CartActor = {
  storeId: string;
  userId: string | null;
  guestToken: string | null;
};

async function resolveActor(): Promise<CartActor> {
  const store = await ensureDeploymentStore();
  const identity = await getAuthenticatedIdentity();
  if (identity) {
    return {
      storeId: identity.membership.store.id,
      userId: identity.user.id,
      guestToken: await readGuestToken(),
    };
  }
  return {
    storeId: store.id,
    userId: null,
    guestToken: await readGuestToken(),
  };
}

async function ensureGuestToken(actor: CartActor): Promise<string> {
  if (actor.guestToken) {
    return actor.guestToken;
  }
  const token = createGuestToken();
  await writeGuestToken(token);
  return token;
}

async function findUserCart(
  storeId: string,
  userId: string,
): Promise<CartRecord | null> {
  const prisma = getPrisma();
  return prisma.cart.findUnique({
    where: { storeId_userId: { storeId, userId } },
    include: cartWithItemsInclude,
  });
}

async function findGuestCart(
  storeId: string,
  guestToken: string,
): Promise<CartRecord | null> {
  const prisma = getPrisma();
  return prisma.cart.findUnique({
    where: { storeId_guestToken: { storeId, guestToken } },
    include: cartWithItemsInclude,
  });
}

async function getOrCreateCart(actor: CartActor): Promise<CartRecord> {
  const prisma = getPrisma();

  if (actor.userId) {
    const existing = await findUserCart(actor.storeId, actor.userId);
    if (existing) {
      return existing;
    }
    return prisma.cart.create({
      data: { storeId: actor.storeId, userId: actor.userId },
      include: cartWithItemsInclude,
    });
  }

  const guestToken = await ensureGuestToken(actor);
  const existing = await findGuestCart(actor.storeId, guestToken);
  if (existing) {
    return existing;
  }
  return prisma.cart.create({
    data: { storeId: actor.storeId, guestToken },
    include: cartWithItemsInclude,
  });
}

async function loadCartOrEmpty(actor: CartActor): Promise<CartRecord | null> {
  if (actor.userId) {
    return findUserCart(actor.storeId, actor.userId);
  }
  if (!actor.guestToken) {
    return null;
  }
  return findGuestCart(actor.storeId, actor.guestToken);
}

async function toLineView(item: CartItemRecord): Promise<CartLineView> {
  const primaryImage =
    item.product.images.find((image) => image.isPrimary) ??
    item.product.images[0];

  const issues: string[] = [];
  let isAvailable = true;
  let maxQuantity: number | null = cartConfig.maxQuantityPerLine;

  if (item.product.status !== "ACTIVE") {
    issues.push("This product is no longer available");
    isAvailable = false;
    maxQuantity = 0;
  }

  try {
    const availability = await getPublicVariantAvailability(item.variantId);
    if (availability.trackInventory) {
      maxQuantity = Math.min(
        cartConfig.maxQuantityPerLine,
        Math.max(0, availability.available),
      );
      if (!availability.isInStock || availability.available < item.quantity) {
        issues.push(
          availability.available <= 0
            ? "Out of stock"
            : `Only ${availability.available} left`,
        );
        isAvailable = availability.available > 0;
      }
    }
  } catch {
    issues.push("Could not verify stock");
  }

  return {
    id: item.id,
    productId: item.productId,
    productName: item.product.name,
    productSlug: item.product.slug,
    variantId: item.variantId,
    variantName: item.variant.name,
    sku: item.variant.sku,
    quantity: item.quantity,
    unitPriceAmount: item.variant.priceAmount,
    compareAtAmount: item.variant.compareAtAmount,
    lineTotalAmount: lineTotal(item.variant.priceAmount, item.quantity),
    imageUrl: primaryImage?.url ?? null,
    isAvailable,
    maxQuantity,
    issues,
  };
}

async function toCartView(cart: CartRecord): Promise<CartView> {
  const lines = await Promise.all(cart.items.map(toLineView));
  const { resolveStoreCurrency } = await import(
    "@/features/settings/services"
  );
  const currency = await resolveStoreCurrency();
  return {
    id: cart.id,
    storeId: cart.storeId,
    ownerKind: cart.userId ? "user" : "guest",
    lines,
    totals: calculateCartTotals(lines, currency),
    updatedAt: cart.updatedAt.toISOString(),
  };
}

async function emptyCartView(
  storeId: string,
  ownerKind: CartView["ownerKind"],
): Promise<CartView> {
  const { resolveStoreCurrency } = await import(
    "@/features/settings/services"
  );
  const currency = await resolveStoreCurrency();
  return {
    id: "",
    storeId,
    ownerKind,
    lines: [],
    totals: calculateCartTotals([], currency),
    updatedAt: new Date().toISOString(),
  };
}

async function assertVariantPurchasable(
  storeId: string,
  variantId: string,
  quantity: number,
) {
  const prisma = getPrisma();
  const variant = await prisma.productVariant.findFirst({
    where: {
      id: variantId,
      product: { storeId, status: "ACTIVE" },
    },
    select: {
      id: true,
      productId: true,
      name: true,
      priceAmount: true,
    },
  });

  if (!variant) {
    throw new NotFoundError("Product variant not found");
  }

  const availability = await getPublicVariantAvailability(variantId);
  if (availability.trackInventory && availability.available < quantity) {
    throw new ValidationError(
      availability.available <= 0
        ? "This item is out of stock"
        : `Only ${availability.available} available`,
    );
  }

  return variant;
}

/**
 * Get the current cart for guest or signed-in shopper.
 */
export async function getCart(): Promise<CartView> {
  const actor = await resolveActor();
  const cart = await loadCartOrEmpty(actor);
  if (!cart) {
    return await emptyCartView(actor.storeId, actor.userId ? "user" : "guest");
  }
  return await toCartView(cart);
}

/**
 * Add or increase a variant line.
 */
export async function addCartItem(input: unknown): Promise<CartView> {
  const data = parseAddCartItem(input);
  const actor = await resolveActor();
  const variant = await assertVariantPurchasable(
    actor.storeId,
    data.variantId,
    data.quantity,
  );

  const cart = await getOrCreateCart(actor);
  if (cart.items.length >= cartConfig.maxLines) {
    const existing = cart.items.find((item) => item.variantId === data.variantId);
    if (!existing) {
      throw new ValidationError("Cart is full");
    }
  }

  const prisma = getPrisma();
  const existing = cart.items.find((item) => item.variantId === data.variantId);
  const nextQty = (existing?.quantity ?? 0) + data.quantity;
  await assertVariantPurchasable(actor.storeId, data.variantId, nextQty);

  if (existing) {
    await prisma.cartItem.update({
      where: { id: existing.id },
      data: { quantity: nextQty },
    });
  } else {
    await prisma.cartItem.create({
      data: {
        cartId: cart.id,
        productId: variant.productId,
        variantId: variant.id,
        quantity: data.quantity,
      },
    });
  }

  await prisma.cart.update({
    where: { id: cart.id },
    data: { updatedAt: new Date() },
  });

  log.info(
    { cartId: cart.id, variantId: data.variantId, quantity: data.quantity },
    "Cart item added",
  );

  const refreshed = await loadCartOrEmpty(actor);
  return refreshed ? await toCartView(refreshed) : await emptyCartView(actor.storeId, actor.userId ? "user" : "guest");
}

/**
 * Set absolute quantity (0 removes the line).
 */
export async function updateCartItem(
  variantId: string,
  input: unknown,
): Promise<CartView> {
  const data = parseUpdateCartItem(input);
  const actor = await resolveActor();
  const cart = await loadCartOrEmpty(actor);
  if (!cart) {
    throw new NotFoundError("Cart not found");
  }

  const existing = cart.items.find((item) => item.variantId === variantId);
  if (!existing) {
    throw new NotFoundError("Cart item not found");
  }

  const prisma = getPrisma();

  if (data.quantity === 0) {
    await prisma.cartItem.delete({ where: { id: existing.id } });
  } else {
    await assertVariantPurchasable(actor.storeId, variantId, data.quantity);
    await prisma.cartItem.update({
      where: { id: existing.id },
      data: { quantity: data.quantity },
    });
  }

  await prisma.cart.update({
    where: { id: cart.id },
    data: { updatedAt: new Date() },
  });

  log.info(
    { cartId: cart.id, variantId, quantity: data.quantity },
    "Cart item updated",
  );

  const refreshed = await loadCartOrEmpty(actor);
  return refreshed ? await toCartView(refreshed) : await emptyCartView(actor.storeId, actor.userId ? "user" : "guest");
}

export async function removeCartItem(variantId: string): Promise<CartView> {
  return updateCartItem(variantId, { quantity: 0 });
}

export async function clearCart(): Promise<CartView> {
  const actor = await resolveActor();
  const cart = await loadCartOrEmpty(actor);
  if (!cart) {
    return await emptyCartView(actor.storeId, actor.userId ? "user" : "guest");
  }

  const prisma = getPrisma();
  await prisma.cartItem.deleteMany({ where: { cartId: cart.id } });
  await prisma.cart.update({
    where: { id: cart.id },
    data: { updatedAt: new Date() },
  });

  log.info({ cartId: cart.id }, "Cart cleared");

  const refreshed = await loadCartOrEmpty(actor);
  return refreshed ? await toCartView(refreshed) : await emptyCartView(actor.storeId, actor.userId ? "user" : "guest");
}

/**
 * Merge guest cart into the signed-in user cart, then drop the guest cart.
 */
export async function mergeGuestCart(): Promise<CartView> {
  const actor = await resolveActor();
  if (!actor.userId) {
    throw new ValidationError("Sign in to merge your cart");
  }

  const guestToken = actor.guestToken;
  if (!guestToken) {
    return getCart();
  }

  const guestCart = await findGuestCart(actor.storeId, guestToken);
  if (!guestCart || guestCart.items.length === 0) {
    await clearGuestToken();
    return getCart();
  }

  const userCart = await getOrCreateCart({
    storeId: actor.storeId,
    userId: actor.userId,
    guestToken: null,
  });

  const prisma = getPrisma();

  for (const item of guestCart.items) {
    try {
      const existing = userCart.items.find(
        (row) => row.variantId === item.variantId,
      );
      const nextQty = (existing?.quantity ?? 0) + item.quantity;
      await assertVariantPurchasable(actor.storeId, item.variantId, nextQty);

      if (existing) {
        await prisma.cartItem.update({
          where: { id: existing.id },
          data: { quantity: nextQty },
        });
      } else {
        if (userCart.items.length >= cartConfig.maxLines) {
          continue;
        }
        await prisma.cartItem.create({
          data: {
            cartId: userCart.id,
            productId: item.productId,
            variantId: item.variantId,
            quantity: item.quantity,
          },
        });
        userCart.items.push(item);
      }
    } catch (error) {
      log.warn(
        { variantId: item.variantId, err: error },
        "Skipped guest cart line during merge",
      );
    }
  }

  await prisma.cartItem.deleteMany({ where: { cartId: guestCart.id } });
  await prisma.cart.delete({ where: { id: guestCart.id } });
  await clearGuestToken();

  log.info(
    { userId: actor.userId, guestCartId: guestCart.id, userCartId: userCart.id },
    "Guest cart merged",
  );

  return getCart();
}

/**
 * Migrate legacy localStorage lines into the server cart (one-shot).
 */
export async function migrateLegacyCartItems(input: unknown): Promise<CartView> {
  const data = parseMigrateCartItems(input);
  for (const item of data.items) {
    try {
      await addCartItem(item);
    } catch (error) {
      log.warn({ variantId: item.variantId, err: error }, "Legacy cart line skipped");
    }
  }
  return getCart();
}
