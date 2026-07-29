import type { CartView } from "@/features/cart/types";

export const cartQueryKey = ["cart"] as const;

type ApiEnvelope<T> = {
  success: boolean;
  data?: T;
  error?: { message?: string; code?: string };
};

async function parseCartResponse(response: Response): Promise<CartView> {
  const payload = (await response.json()) as ApiEnvelope<CartView>;
  if (!response.ok || !payload.success || !payload.data) {
    throw new Error(payload.error?.message ?? "Cart request failed");
  }
  return payload.data;
}

export async function fetchCart(): Promise<CartView> {
  const response = await fetch("/api/cart", { credentials: "include" });
  return parseCartResponse(response);
}

export async function apiAddCartItem(input: {
  variantId: string;
  quantity?: number;
}): Promise<CartView> {
  const response = await fetch("/api/cart/items", {
    method: "POST",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });
  return parseCartResponse(response);
}

export async function apiUpdateCartItem(
  variantId: string,
  quantity: number,
): Promise<CartView> {
  const response = await fetch(`/api/cart/items/${variantId}`, {
    method: "PATCH",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ quantity }),
  });
  return parseCartResponse(response);
}

export async function apiRemoveCartItem(variantId: string): Promise<CartView> {
  const response = await fetch(`/api/cart/items/${variantId}`, {
    method: "DELETE",
    credentials: "include",
  });
  return parseCartResponse(response);
}

export async function apiClearCart(): Promise<CartView> {
  const response = await fetch("/api/cart", {
    method: "DELETE",
    credentials: "include",
  });
  return parseCartResponse(response);
}

export async function apiMergeCart(): Promise<CartView> {
  const response = await fetch("/api/cart/merge", {
    method: "POST",
    credentials: "include",
  });
  return parseCartResponse(response);
}

export async function apiMigrateLegacyCart(items: Array<{
  variantId: string;
  quantity: number;
}>): Promise<CartView> {
  const response = await fetch("/api/cart/migrate", {
    method: "POST",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ items }),
  });
  return parseCartResponse(response);
}
