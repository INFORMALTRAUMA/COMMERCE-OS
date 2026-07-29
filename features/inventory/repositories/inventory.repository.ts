import type { Prisma } from "@/generated/prisma/client";

import { getPrisma } from "@/lib/db";

export type InventoryItemRecord = Prisma.InventoryItemGetPayload<{
  include: {
    warehouse: true;
    variant: {
      include: {
        product: true;
      };
    };
  };
}>;

const itemInclude = {
  warehouse: true,
  variant: {
    include: {
      product: true,
    },
  },
} satisfies Prisma.InventoryItemInclude;

export async function findDefaultWarehouse(storeId: string) {
  const prisma = getPrisma();
  return prisma.warehouse.findFirst({
    where: { storeId, isDefault: true, isActive: true },
  });
}

export async function createDefaultWarehouse(storeId: string) {
  const prisma = getPrisma();
  return prisma.warehouse.create({
    data: {
      storeId,
      code: "DEFAULT",
      name: "Main warehouse",
      isDefault: true,
      isActive: true,
    },
  });
}

export async function findInventoryItemById(
  storeId: string,
  inventoryItemId: string,
): Promise<InventoryItemRecord | null> {
  const prisma = getPrisma();
  return prisma.inventoryItem.findFirst({
    where: { id: inventoryItemId, storeId },
    include: itemInclude,
  });
}

export async function findInventoryItemByVariant(
  storeId: string,
  warehouseId: string,
  variantId: string,
): Promise<InventoryItemRecord | null> {
  const prisma = getPrisma();
  return prisma.inventoryItem.findFirst({
    where: { storeId, warehouseId, variantId },
    include: itemInclude,
  });
}

export async function createInventoryItem(input: {
  storeId: string;
  warehouseId: string;
  variantId: string;
  onHand?: number;
  reserved?: number;
  lowStockThreshold?: number | null;
}): Promise<InventoryItemRecord> {
  const prisma = getPrisma();
  return prisma.inventoryItem.create({
    data: {
      storeId: input.storeId,
      warehouseId: input.warehouseId,
      variantId: input.variantId,
      onHand: input.onHand ?? 0,
      reserved: input.reserved ?? 0,
      lowStockThreshold: input.lowStockThreshold ?? null,
    },
    include: itemInclude,
  });
}

export async function countInventoryItems(
  where: Prisma.InventoryItemWhereInput,
): Promise<number> {
  const prisma = getPrisma();
  return prisma.inventoryItem.count({ where });
}

export async function findInventoryItems(
  where: Prisma.InventoryItemWhereInput,
  options?: { skip?: number; take?: number },
): Promise<InventoryItemRecord[]> {
  const prisma = getPrisma();
  return prisma.inventoryItem.findMany({
    where,
    include: itemInclude,
    orderBy: [{ updatedAt: "desc" }],
    skip: options?.skip,
    take: options?.take,
  });
}

export async function updateInventoryQuantities(input: {
  inventoryItemId: string;
  onHand: number;
  reserved: number;
  movement: {
    storeId: string;
    type:
      | "ADJUSTMENT"
      | "RECEIPT"
      | "SALE"
      | "RESERVE"
      | "RELEASE"
      | "RETURN"
      | "TRANSFER_IN"
      | "TRANSFER_OUT";
    quantityChange: number;
    onHandAfter: number;
    reservedAfter: number;
    reason?: string | null;
    referenceType?: string | null;
    referenceId?: string | null;
    createdByUserId?: string | null;
  };
  settings?: {
    lowStockThreshold?: number | null;
    trackInventory?: boolean;
  };
}): Promise<InventoryItemRecord> {
  const prisma = getPrisma();

  return prisma.$transaction(async (tx) => {
    await tx.inventoryItem.update({
      where: { id: input.inventoryItemId },
      data: {
        onHand: input.onHand,
        reserved: input.reserved,
        ...(input.settings?.lowStockThreshold !== undefined
          ? { lowStockThreshold: input.settings.lowStockThreshold }
          : {}),
        ...(input.settings?.trackInventory !== undefined
          ? { trackInventory: input.settings.trackInventory }
          : {}),
      },
    });

    await tx.inventoryMovement.create({
      data: {
        storeId: input.movement.storeId,
        inventoryItemId: input.inventoryItemId,
        type: input.movement.type,
        quantityChange: input.movement.quantityChange,
        onHandAfter: input.movement.onHandAfter,
        reservedAfter: input.movement.reservedAfter,
        reason: input.movement.reason ?? null,
        referenceType: input.movement.referenceType ?? null,
        referenceId: input.movement.referenceId ?? null,
        createdByUserId: input.movement.createdByUserId ?? null,
      },
    });

    return tx.inventoryItem.findFirstOrThrow({
      where: { id: input.inventoryItemId },
      include: itemInclude,
    });
  });
}

export async function updateInventorySettings(
  inventoryItemId: string,
  data: { lowStockThreshold?: number | null; trackInventory?: boolean },
): Promise<InventoryItemRecord> {
  const prisma = getPrisma();
  return prisma.inventoryItem.update({
    where: { id: inventoryItemId },
    data,
    include: itemInclude,
  });
}

export async function listMovements(
  storeId: string,
  inventoryItemId: string,
  options?: { take?: number },
) {
  const prisma = getPrisma();
  return prisma.inventoryMovement.findMany({
    where: { storeId, inventoryItemId },
    orderBy: { createdAt: "desc" },
    take: options?.take ?? 50,
  });
}

export async function findVariantInStore(storeId: string, variantId: string) {
  const prisma = getPrisma();
  return prisma.productVariant.findFirst({
    where: {
      id: variantId,
      product: { storeId },
    },
    select: { id: true, productId: true },
  });
}

export async function listVariantIdsForStore(storeId: string): Promise<string[]> {
  const prisma = getPrisma();
  const rows = await prisma.productVariant.findMany({
    where: { product: { storeId } },
    select: { id: true },
  });
  return rows.map((row) => row.id);
}
