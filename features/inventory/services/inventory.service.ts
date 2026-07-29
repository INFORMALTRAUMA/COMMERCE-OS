import type { Prisma } from "@/generated/prisma/client";

import { PAGINATION, PERMISSIONS } from "@/config/constants";
import {
  applyOnHandDelta,
  applyRelease,
  applyReserve,
  applySaleFromReserved,
  availableStock,
  isLowStock,
} from "@/features/inventory/lib/stock-math";
import * as inventoryRepository from "@/features/inventory/repositories/inventory.repository";
import {
  toInventoryItem,
  toInventoryMovement,
} from "@/features/inventory/services/inventory-mapper";
import { assertInventoryPermission } from "@/features/inventory/services/inventory-permissions";
import type {
  InventoryItem,
  InventoryMovement,
} from "@/features/inventory/types";
import {
  inventoryItemIdSchema,
  parseAdjustStock,
  parseListInventory,
  parseReleaseStock,
  parseReserveStock,
  parseSetStock,
  parseUpdateInventorySettings,
  variantIdSchema,
} from "@/features/inventory/validation";
import type { AuthenticatedIdentity } from "@/features/identity/types";
import { ensureDeploymentStore } from "@/features/identity/services/store.service";
import { NotFoundError, ValidationError } from "@/lib/errors";
import { createLogger } from "@/lib/logging";
import type { PaginatedResult } from "@/types";

const log = createLogger("inventory.service");

async function getOrCreateDefaultWarehouse(storeId: string) {
  const existing = await inventoryRepository.findDefaultWarehouse(storeId);
  if (existing) {
    return existing;
  }
  return inventoryRepository.createDefaultWarehouse(storeId);
}

/**
 * Ensure an inventory row exists for a variant at the default warehouse.
 * Public for Catalog to call after variant creation — Inventory still owns the row.
 */
export async function ensureInventoryForVariant(
  storeId: string,
  variantId: string,
): Promise<InventoryItem> {
  const variant = await inventoryRepository.findVariantInStore(
    storeId,
    variantId,
  );
  if (!variant) {
    throw new NotFoundError("Variant not found");
  }

  const warehouse = await getOrCreateDefaultWarehouse(storeId);
  const existing = await inventoryRepository.findInventoryItemByVariant(
    storeId,
    warehouse.id,
    variantId,
  );

  if (existing) {
    return toInventoryItem(existing);
  }

  const created = await inventoryRepository.createInventoryItem({
    storeId,
    warehouseId: warehouse.id,
    variantId,
  });

  log.info(
    { storeId, variantId, inventoryItemId: created.id },
    "Inventory item ensured",
  );

  return toInventoryItem(created);
}

async function ensureMissingInventoryItems(storeId: string): Promise<void> {
  const warehouse = await getOrCreateDefaultWarehouse(storeId);
  const variantIds = await inventoryRepository.listVariantIdsForStore(storeId);
  const existing = await inventoryRepository.findInventoryItems({
    storeId,
    warehouseId: warehouse.id,
  });
  const existingVariantIds = new Set(existing.map((item) => item.variantId));

  for (const variantId of variantIds) {
    if (!existingVariantIds.has(variantId)) {
      await inventoryRepository.createInventoryItem({
        storeId,
        warehouseId: warehouse.id,
        variantId,
      });
    }
  }
}

/**
 * Authoritative Inventory service — stock lives only here.
 */
export async function listInventory(
  identity: AuthenticatedIdentity,
  input: unknown,
): Promise<PaginatedResult<InventoryItem>> {
  assertInventoryPermission(
    identity.membership.role,
    PERMISSIONS.INVENTORY_VIEW,
  );

  const filters = parseListInventory(input);
  const storeId = identity.membership.store.id;
  await ensureMissingInventoryItems(storeId);

  const page = filters.page ?? PAGINATION.DEFAULT_PAGE;
  const pageSize = filters.pageSize ?? PAGINATION.DEFAULT_PAGE_SIZE;
  const skip = (page - 1) * pageSize;

  const where: Prisma.InventoryItemWhereInput = {
    storeId,
    ...(filters.warehouseId ? { warehouseId: filters.warehouseId } : {}),
    ...(filters.query
      ? {
          OR: [
            {
              variant: {
                sku: { contains: filters.query, mode: "insensitive" },
              },
            },
            {
              variant: {
                name: { contains: filters.query, mode: "insensitive" },
              },
            },
            {
              variant: {
                product: {
                  name: { contains: filters.query, mode: "insensitive" },
                },
              },
            },
          ],
        }
      : {}),
  };

  const [totalItems, records] = await Promise.all([
    inventoryRepository.countInventoryItems(where),
    inventoryRepository.findInventoryItems(where, { skip, take: pageSize }),
  ]);

  let items = records.map(toInventoryItem);

  if (filters.lowStockOnly) {
    items = items.filter((item) => item.isLowStock);
  }

  log.info(
    {
      storeId,
      query: filters.query ?? null,
      totalItems,
      page,
    },
    "Inventory listed",
  );

  return {
    items,
    page,
    pageSize,
    totalItems: filters.lowStockOnly ? items.length : totalItems,
    totalPages: Math.max(
      1,
      Math.ceil(
        (filters.lowStockOnly ? items.length : totalItems) / pageSize,
      ),
    ),
  };
}

export async function getInventoryItem(
  identity: AuthenticatedIdentity,
  inventoryItemId: string,
): Promise<InventoryItem> {
  assertInventoryPermission(
    identity.membership.role,
    PERMISSIONS.INVENTORY_VIEW,
  );

  const id = inventoryItemIdSchema.parse(inventoryItemId);
  const record = await inventoryRepository.findInventoryItemById(
    identity.membership.store.id,
    id,
  );

  if (!record) {
    throw new NotFoundError("Inventory item not found");
  }

  return toInventoryItem(record);
}

export async function listInventoryHistory(
  identity: AuthenticatedIdentity,
  inventoryItemId: string,
): Promise<InventoryMovement[]> {
  assertInventoryPermission(
    identity.membership.role,
    PERMISSIONS.INVENTORY_VIEW,
  );

  const id = inventoryItemIdSchema.parse(inventoryItemId);
  const storeId = identity.membership.store.id;
  const existing = await inventoryRepository.findInventoryItemById(storeId, id);
  if (!existing) {
    throw new NotFoundError("Inventory item not found");
  }

  const movements = await inventoryRepository.listMovements(storeId, id);
  return movements.map(toInventoryMovement);
}

export async function adjustStock(
  identity: AuthenticatedIdentity,
  inventoryItemId: string,
  input: unknown,
): Promise<InventoryItem> {
  assertInventoryPermission(
    identity.membership.role,
    PERMISSIONS.INVENTORY_ADJUST,
  );

  const id = inventoryItemIdSchema.parse(inventoryItemId);
  const data = parseAdjustStock(input);
  const storeId = identity.membership.store.id;

  const existing = await inventoryRepository.findInventoryItemById(storeId, id);
  if (!existing) {
    throw new NotFoundError("Inventory item not found");
  }

  let next;
  try {
    next = applyOnHandDelta(
      existing.onHand,
      existing.reserved,
      data.quantityChange,
    );
  } catch (error) {
    throw new ValidationError(
      error instanceof Error ? error.message : "Invalid stock adjustment",
    );
  }

  const record = await inventoryRepository.updateInventoryQuantities({
    inventoryItemId: id,
    onHand: next.onHand,
    reserved: next.reserved,
    movement: {
      storeId,
      type: data.type,
      quantityChange: data.quantityChange,
      onHandAfter: next.onHand,
      reservedAfter: next.reserved,
      reason: data.reason,
      createdByUserId: identity.user.id,
    },
  });

  log.info(
    {
      inventoryItemId: id,
      storeId,
      quantityChange: data.quantityChange,
      available: next.available,
      userId: identity.user.id,
    },
    "Stock adjusted",
  );

  return toInventoryItem(record);
}

export async function setStock(
  identity: AuthenticatedIdentity,
  inventoryItemId: string,
  input: unknown,
): Promise<InventoryItem> {
  assertInventoryPermission(
    identity.membership.role,
    PERMISSIONS.INVENTORY_ADJUST,
  );

  const id = inventoryItemIdSchema.parse(inventoryItemId);
  const data = parseSetStock(input);
  const storeId = identity.membership.store.id;

  const existing = await inventoryRepository.findInventoryItemById(storeId, id);
  if (!existing) {
    throw new NotFoundError("Inventory item not found");
  }

  const delta = data.onHand - existing.onHand;
  if (delta === 0) {
    return toInventoryItem(existing);
  }

  let next;
  try {
    next = applyOnHandDelta(existing.onHand, existing.reserved, delta);
  } catch (error) {
    throw new ValidationError(
      error instanceof Error ? error.message : "Invalid stock level",
    );
  }

  const record = await inventoryRepository.updateInventoryQuantities({
    inventoryItemId: id,
    onHand: next.onHand,
    reserved: next.reserved,
    movement: {
      storeId,
      type: "ADJUSTMENT",
      quantityChange: delta,
      onHandAfter: next.onHand,
      reservedAfter: next.reserved,
      reason: data.reason,
      createdByUserId: identity.user.id,
    },
  });

  log.info(
    {
      inventoryItemId: id,
      storeId,
      onHand: next.onHand,
      userId: identity.user.id,
    },
    "Stock set",
  );

  return toInventoryItem(record);
}

export async function updateInventorySettings(
  identity: AuthenticatedIdentity,
  inventoryItemId: string,
  input: unknown,
): Promise<InventoryItem> {
  assertInventoryPermission(
    identity.membership.role,
    PERMISSIONS.INVENTORY_UPDATE,
  );

  const id = inventoryItemIdSchema.parse(inventoryItemId);
  const data = parseUpdateInventorySettings(input);
  const storeId = identity.membership.store.id;

  const existing = await inventoryRepository.findInventoryItemById(storeId, id);
  if (!existing) {
    throw new NotFoundError("Inventory item not found");
  }

  const record = await inventoryRepository.updateInventorySettings(id, data);
  return toInventoryItem(record);
}

export async function reserveStock(
  identity: AuthenticatedIdentity,
  inventoryItemId: string,
  input: unknown,
): Promise<InventoryItem> {
  assertInventoryPermission(
    identity.membership.role,
    PERMISSIONS.INVENTORY_UPDATE,
  );

  const id = inventoryItemIdSchema.parse(inventoryItemId);
  const data = parseReserveStock(input);
  const storeId = identity.membership.store.id;

  const existing = await inventoryRepository.findInventoryItemById(storeId, id);
  if (!existing) {
    throw new NotFoundError("Inventory item not found");
  }

  let next;
  try {
    next = applyReserve(existing.onHand, existing.reserved, data.quantity);
  } catch (error) {
    throw new ValidationError(
      error instanceof Error ? error.message : "Unable to reserve stock",
    );
  }

  const record = await inventoryRepository.updateInventoryQuantities({
    inventoryItemId: id,
    onHand: next.onHand,
    reserved: next.reserved,
    movement: {
      storeId,
      type: "RESERVE",
      quantityChange: data.quantity,
      onHandAfter: next.onHand,
      reservedAfter: next.reserved,
      reason: data.reason ?? "Reserved",
      referenceType: data.referenceType,
      referenceId: data.referenceId,
      createdByUserId: identity.user.id,
    },
  });

  log.info(
    {
      inventoryItemId: id,
      quantity: data.quantity,
      available: next.available,
      userId: identity.user.id,
    },
    "Stock reserved",
  );

  return toInventoryItem(record);
}

export async function releaseStock(
  identity: AuthenticatedIdentity,
  inventoryItemId: string,
  input: unknown,
): Promise<InventoryItem> {
  assertInventoryPermission(
    identity.membership.role,
    PERMISSIONS.INVENTORY_UPDATE,
  );

  const id = inventoryItemIdSchema.parse(inventoryItemId);
  const data = parseReleaseStock(input);
  const storeId = identity.membership.store.id;

  const existing = await inventoryRepository.findInventoryItemById(storeId, id);
  if (!existing) {
    throw new NotFoundError("Inventory item not found");
  }

  let next;
  try {
    next = applyRelease(existing.onHand, existing.reserved, data.quantity);
  } catch (error) {
    throw new ValidationError(
      error instanceof Error ? error.message : "Unable to release stock",
    );
  }

  const record = await inventoryRepository.updateInventoryQuantities({
    inventoryItemId: id,
    onHand: next.onHand,
    reserved: next.reserved,
    movement: {
      storeId,
      type: "RELEASE",
      quantityChange: -data.quantity,
      onHandAfter: next.onHand,
      reservedAfter: next.reserved,
      reason: data.reason ?? "Released",
      referenceType: data.referenceType,
      referenceId: data.referenceId,
      createdByUserId: identity.user.id,
    },
  });

  return toInventoryItem(record);
}

/** Public helper for checkout — commit reserved units as a sale. */
export async function commitReservedSale(
  identity: AuthenticatedIdentity,
  inventoryItemId: string,
  quantity: number,
  reference?: { referenceType?: string; referenceId?: string },
): Promise<InventoryItem> {
  assertInventoryPermission(
    identity.membership.role,
    PERMISSIONS.INVENTORY_UPDATE,
  );

  const id = inventoryItemIdSchema.parse(inventoryItemId);
  const storeId = identity.membership.store.id;
  const existing = await inventoryRepository.findInventoryItemById(storeId, id);
  if (!existing) {
    throw new NotFoundError("Inventory item not found");
  }

  let next;
  try {
    next = applySaleFromReserved(existing.onHand, existing.reserved, quantity);
  } catch (error) {
    throw new ValidationError(
      error instanceof Error ? error.message : "Unable to commit sale",
    );
  }

  const record = await inventoryRepository.updateInventoryQuantities({
    inventoryItemId: id,
    onHand: next.onHand,
    reserved: next.reserved,
    movement: {
      storeId,
      type: "SALE",
      quantityChange: -quantity,
      onHandAfter: next.onHand,
      reservedAfter: next.reserved,
      reason: "Sale committed",
      referenceType: reference?.referenceType,
      referenceId: reference?.referenceId,
      createdByUserId: identity.user.id,
    },
  });

  return toInventoryItem(record);
}

export async function getAvailableForVariant(
  identity: AuthenticatedIdentity,
  variantId: string,
): Promise<number> {
  assertInventoryPermission(
    identity.membership.role,
    PERMISSIONS.INVENTORY_VIEW,
  );

  const id = variantIdSchema.parse(variantId);
  const item = await ensureInventoryForVariant(
    identity.membership.store.id,
    id,
  );
  return availableStock(item.onHand, item.reserved);
}

export type PublicVariantAvailability = {
  variantId: string;
  onHand: number;
  reserved: number;
  available: number;
  trackInventory: boolean;
  isInStock: boolean;
  status: "in_stock" | "low_stock" | "out_of_stock" | "not_tracked";
};

/**
 * Public storefront stock read — Inventory owns quantities.
 */
export async function getPublicVariantAvailability(
  variantId: string,
): Promise<PublicVariantAvailability> {
  const id = variantIdSchema.parse(variantId);
  const store = await ensureDeploymentStore();
  const item = await ensureInventoryForVariant(store.id, id);

  const available = availableStock(item.onHand, item.reserved);
  const low = isLowStock(item.onHand, item.reserved, item.lowStockThreshold);

  let status: PublicVariantAvailability["status"] = "in_stock";
  if (!item.trackInventory) {
    status = "not_tracked";
  } else if (available <= 0) {
    status = "out_of_stock";
  } else if (low) {
    status = "low_stock";
  }

  return {
    variantId: id,
    onHand: item.onHand,
    reserved: item.reserved,
    available,
    trackInventory: item.trackInventory,
    isInStock: !item.trackInventory || available > 0,
    status,
  };
}

/**
 * Checkout/orders-only stock reserve — no admin RBAC (Inventory still owns math).
 */
export async function reserveStockForOrder(input: {
  storeId: string;
  variantId: string;
  quantity: number;
  orderId: string;
  createdByUserId?: string | null;
}): Promise<InventoryItem> {
  const variantId = variantIdSchema.parse(input.variantId);
  const item = await ensureInventoryForVariant(input.storeId, variantId);

  if (!item.trackInventory) {
    return item;
  }

  let next;
  try {
    next = applyReserve(item.onHand, item.reserved, input.quantity);
  } catch (error) {
    throw new ValidationError(
      error instanceof Error ? error.message : "Unable to reserve stock",
    );
  }

  const record = await inventoryRepository.updateInventoryQuantities({
    inventoryItemId: item.id,
    onHand: next.onHand,
    reserved: next.reserved,
    movement: {
      storeId: input.storeId,
      type: "RESERVE",
      quantityChange: input.quantity,
      onHandAfter: next.onHand,
      reservedAfter: next.reserved,
      reason: "Checkout order reserve",
      referenceType: "order",
      referenceId: input.orderId,
      createdByUserId: input.createdByUserId ?? undefined,
    },
  });

  return toInventoryItem(record);
}

export async function releaseStockForOrder(input: {
  storeId: string;
  variantId: string;
  quantity: number;
  orderId: string;
  createdByUserId?: string | null;
}): Promise<InventoryItem> {
  const variantId = variantIdSchema.parse(input.variantId);
  const item = await ensureInventoryForVariant(input.storeId, variantId);

  if (!item.trackInventory) {
    return item;
  }

  let next;
  try {
    next = applyRelease(item.onHand, item.reserved, input.quantity);
  } catch (error) {
    throw new ValidationError(
      error instanceof Error ? error.message : "Unable to release stock",
    );
  }

  const record = await inventoryRepository.updateInventoryQuantities({
    inventoryItemId: item.id,
    onHand: next.onHand,
    reserved: next.reserved,
    movement: {
      storeId: input.storeId,
      type: "RELEASE",
      quantityChange: -input.quantity,
      onHandAfter: next.onHand,
      reservedAfter: next.reserved,
      reason: "Checkout order release",
      referenceType: "order",
      referenceId: input.orderId,
      createdByUserId: input.createdByUserId ?? undefined,
    },
  });

  return toInventoryItem(record);
}

/**
 * Commit reserved checkout stock after successful payment.
 */
export async function commitStockForOrder(input: {
  storeId: string;
  variantId: string;
  quantity: number;
  orderId: string;
  createdByUserId?: string | null;
}): Promise<InventoryItem> {
  const variantId = variantIdSchema.parse(input.variantId);
  const item = await ensureInventoryForVariant(input.storeId, variantId);

  if (!item.trackInventory) {
    return item;
  }

  let next;
  try {
    next = applySaleFromReserved(item.onHand, item.reserved, input.quantity);
  } catch (error) {
    throw new ValidationError(
      error instanceof Error ? error.message : "Unable to commit sale",
    );
  }

  const record = await inventoryRepository.updateInventoryQuantities({
    inventoryItemId: item.id,
    onHand: next.onHand,
    reserved: next.reserved,
    movement: {
      storeId: input.storeId,
      type: "SALE",
      quantityChange: -input.quantity,
      onHandAfter: next.onHand,
      reservedAfter: next.reserved,
      reason: "Payment captured — sale committed",
      referenceType: "order",
      referenceId: input.orderId,
      createdByUserId: input.createdByUserId ?? undefined,
    },
  });

  return toInventoryItem(record);
}
