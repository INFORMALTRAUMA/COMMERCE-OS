export type CartOwnerKind = "guest" | "user";

export type CartLineView = {
  id: string;
  productId: string;
  productName: string;
  productSlug: string;
  variantId: string;
  variantName: string;
  sku: string | null;
  quantity: number;
  unitPriceAmount: number;
  compareAtAmount: number | null;
  lineTotalAmount: number;
  imageUrl: string | null;
  isAvailable: boolean;
  maxQuantity: number | null;
  issues: string[];
};

export type CartTotals = {
  currency: string;
  itemCount: number;
  lineCount: number;
  subtotalAmount: number;
  compareAtSavingsAmount: number;
  totalAmount: number;
};

export type CartView = {
  id: string;
  storeId: string;
  ownerKind: CartOwnerKind;
  lines: CartLineView[];
  totals: CartTotals;
  updatedAt: string;
};

/** Client add payload — variant is authoritative; product fields resolved server-side. */
export type AddCartItemInput = {
  variantId: string;
  quantity?: number;
};

export type UpdateCartItemInput = {
  variantId: string;
  quantity: number;
};

/** @deprecated Prefer CartLineView from server — kept for legacy localStorage migration. */
export type CartLine = {
  productId: string;
  productSlug: string;
  productName: string;
  variantId: string;
  variantName: string;
  sku: string | null;
  unitPriceAmount: number;
  quantity: number;
  imageUrl: string | null;
};

export type CartState = {
  lines: CartLine[];
  updatedAt: string;
};
