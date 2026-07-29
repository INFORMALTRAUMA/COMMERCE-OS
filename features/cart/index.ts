/**
 * Feature: cart
 * Owns guest + logged-in shopping carts, merge, calculations, and storefront UI.
 *
 * Client components must import UI from `@/features/cart/components`.
 * Server code must import services from `@/features/cart/services`.
 * Do not pull services through this barrel from Client Components.
 */
export const featureName = "cart" as const;

export type {
  CartLine,
  CartState,
  CartLineView,
  CartView,
  CartTotals,
  CartOwnerKind,
  AddCartItemInput,
  UpdateCartItemInput,
} from "./types";

export {
  CartProvider,
  useCart,
  CartPageView,
  CartLineRow,
  CartSummary,
  CartEmptyState,
  CartNavButton,
} from "./components";

export { calculateCartTotals, lineTotal } from "./lib/calculations";
