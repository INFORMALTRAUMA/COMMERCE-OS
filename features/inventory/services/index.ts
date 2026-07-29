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
} from "./inventory.service";
export type { PublicVariantAvailability } from "./inventory.service";
export { assertInventoryPermission } from "./inventory-permissions";
