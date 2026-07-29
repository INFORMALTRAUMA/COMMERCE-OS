import {
  availableStock,
  isLowStock,
} from "@/features/inventory/lib/stock-math";
import type { InventoryItemRecord } from "@/features/inventory/repositories/inventory.repository";
import type {
  InventoryItem,
  InventoryMovement,
  InventoryMovementType,
} from "@/features/inventory/types";

export function toInventoryItem(record: InventoryItemRecord): InventoryItem {
  const available = availableStock(record.onHand, record.reserved);

  return {
    id: record.id,
    storeId: record.storeId,
    warehouseId: record.warehouseId,
    warehouseCode: record.warehouse.code,
    warehouseName: record.warehouse.name,
    variantId: record.variantId,
    productId: record.variant.productId,
    productName: record.variant.product.name,
    variantName: record.variant.name,
    sku: record.variant.sku,
    onHand: record.onHand,
    reserved: record.reserved,
    available,
    lowStockThreshold: record.lowStockThreshold,
    trackInventory: record.trackInventory,
    isLowStock: isLowStock(
      record.onHand,
      record.reserved,
      record.lowStockThreshold,
    ),
    updatedAt: record.updatedAt,
  };
}

export function toInventoryMovement(record: {
  id: string;
  inventoryItemId: string;
  type: InventoryMovementType;
  quantityChange: number;
  onHandAfter: number;
  reservedAfter: number;
  reason: string | null;
  referenceType: string | null;
  referenceId: string | null;
  createdByUserId: string | null;
  createdAt: Date;
}): InventoryMovement {
  return {
    id: record.id,
    inventoryItemId: record.inventoryItemId,
    type: record.type,
    quantityChange: record.quantityChange,
    onHandAfter: record.onHandAfter,
    reservedAfter: record.reservedAfter,
    availableAfter: availableStock(record.onHandAfter, record.reservedAfter),
    reason: record.reason,
    referenceType: record.referenceType,
    referenceId: record.referenceId,
    createdByUserId: record.createdByUserId,
    createdAt: record.createdAt,
  };
}
