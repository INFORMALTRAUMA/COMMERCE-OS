/**
 * Feature: inventory
 * Owns stock, warehouses (future), and stock movements.
 */
export const featureName = "inventory" as const;

export {
  listInventory,
  getInventoryItem,
  listInventoryHistory,
  adjustStock,
  setStock,
  updateInventorySettings,
  reserveStock,
  releaseStock,
  commitReservedSale,
  ensureInventoryForVariant,
  getAvailableForVariant,
  getPublicVariantAvailability,
  reserveStockForOrder,
  releaseStockForOrder,
  commitStockForOrder,
} from "./services";

export type { PublicVariantAvailability } from "./services";

export {
  adjustStockAction,
  setStockAction,
  updateInventorySettingsAction,
} from "./api";

export type {
  InventoryItem,
  InventoryMovement,
  InventoryListItem,
  Warehouse,
  InventoryMovementType,
} from "./types";
