export type InventoryMovementType =
  | "ADJUSTMENT"
  | "RECEIPT"
  | "SALE"
  | "RESERVE"
  | "RELEASE"
  | "RETURN"
  | "TRANSFER_IN"
  | "TRANSFER_OUT";

export type Warehouse = {
  id: string;
  storeId: string;
  code: string;
  name: string;
  isDefault: boolean;
  isActive: boolean;
};

export type InventoryItem = {
  id: string;
  storeId: string;
  warehouseId: string;
  warehouseCode: string;
  warehouseName: string;
  variantId: string;
  productId: string;
  productName: string;
  variantName: string;
  sku: string | null;
  onHand: number;
  reserved: number;
  available: number;
  lowStockThreshold: number | null;
  trackInventory: boolean;
  isLowStock: boolean;
  updatedAt: Date;
};

export type InventoryMovement = {
  id: string;
  inventoryItemId: string;
  type: InventoryMovementType;
  quantityChange: number;
  onHandAfter: number;
  reservedAfter: number;
  availableAfter: number;
  reason: string | null;
  referenceType: string | null;
  referenceId: string | null;
  createdByUserId: string | null;
  createdAt: Date;
};

export type InventoryListItem = InventoryItem;
