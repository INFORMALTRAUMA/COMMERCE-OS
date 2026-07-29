"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import * as React from "react";
import { toast } from "sonner";

import { useSession } from "@/lib/auth/client";

import { cartConfig } from "@/config/cart.config";
import {
  apiAddCartItem,
  apiClearCart,
  apiMergeCart,
  apiMigrateLegacyCart,
  apiRemoveCartItem,
  apiUpdateCartItem,
  cartQueryKey,
  fetchCart,
} from "@/features/cart/api/cart-client";
import {
  calculateCartTotals,
  lineTotal,
} from "@/features/cart/lib/calculations";
import type { CartLine, CartLineView, CartState, CartView } from "@/features/cart/types";

type AddItemInput = {
  variantId: string;
  quantity?: number;
  optimistic?: Partial<CartLineView>;
};

type CartContextValue = {
  cart: CartView | null;
  lines: CartLineView[];
  itemCount: number;
  isReady: boolean;
  isFetching: boolean;
  isMutating: boolean;
  addItem: (input: AddItemInput) => Promise<void>;
  updateQuantity: (variantId: string, quantity: number) => Promise<void>;
  removeItem: (variantId: string) => Promise<void>;
  clear: () => Promise<void>;
  refresh: () => Promise<void>;
};

const CartContext = React.createContext<CartContextValue | null>(null);

function emptyCart(): CartView {
  return {
    id: "",
    storeId: "",
    ownerKind: "guest",
    lines: [],
    totals: calculateCartTotals([]),
    updatedAt: new Date().toISOString(),
  };
}

function readLegacyLines(): CartLine[] {
  if (typeof window === "undefined") {
    return [];
  }
  try {
    const raw = window.localStorage.getItem(cartConfig.legacyStorageKey);
    if (!raw) {
      return [];
    }
    const parsed = JSON.parse(raw) as CartState;
    return Array.isArray(parsed.lines) ? parsed.lines : [];
  } catch {
    return [];
  }
}

function clearLegacyStorage() {
  try {
    window.localStorage.removeItem(cartConfig.legacyStorageKey);
  } catch {
    // ignore
  }
}

function applyOptimisticAdd(
  current: CartView,
  variantId: string,
  quantity: number,
  optimistic?: Partial<CartLineView>,
): CartView {
  const existing = current.lines.find((line) => line.variantId === variantId);
  let lines: CartLineView[];
  if (existing) {
    const nextQty = existing.quantity + quantity;
    lines = current.lines.map((line) =>
      line.variantId === variantId
        ? {
            ...line,
            quantity: nextQty,
            lineTotalAmount: lineTotal(line.unitPriceAmount, nextQty),
          }
        : line,
    );
  } else {
    const unitPriceAmount = optimistic?.unitPriceAmount ?? 0;
    lines = [
      ...current.lines,
      {
        id: `optimistic-${variantId}`,
        productId: optimistic?.productId ?? "",
        productName: optimistic?.productName ?? "Item",
        productSlug: optimistic?.productSlug ?? "",
        variantId,
        variantName: optimistic?.variantName ?? "Default",
        sku: optimistic?.sku ?? null,
        quantity,
        unitPriceAmount,
        compareAtAmount: optimistic?.compareAtAmount ?? null,
        lineTotalAmount: lineTotal(unitPriceAmount, quantity),
        imageUrl: optimistic?.imageUrl ?? null,
        isAvailable: true,
        maxQuantity: null,
        issues: [],
      },
    ];
  }
  return {
    ...current,
    lines,
    totals: calculateCartTotals(lines),
    updatedAt: new Date().toISOString(),
  };
}

function applyOptimisticQuantity(
  current: CartView,
  variantId: string,
  quantity: number,
): CartView {
  const lines =
    quantity <= 0
      ? current.lines.filter((line) => line.variantId !== variantId)
      : current.lines.map((line) =>
          line.variantId === variantId
            ? {
                ...line,
                quantity,
                lineTotalAmount: lineTotal(line.unitPriceAmount, quantity),
              }
            : line,
        );
  return {
    ...current,
    lines,
    totals: calculateCartTotals(lines),
    updatedAt: new Date().toISOString(),
  };
}

function CartMergeBridge() {
  const queryClient = useQueryClient();
  const { data: session, isPending } = useSession();
  const isSignedIn = Boolean(session?.user);
  const mergedRef = React.useRef(false);

  React.useEffect(() => {
    if (isPending || !isSignedIn || mergedRef.current) {
      return;
    }
    mergedRef.current = true;
    void (async () => {
      try {
        const cart = await apiMergeCart();
        queryClient.setQueryData(cartQueryKey, cart);
        toast.success("Cart updated", {
          description: "Your guest items were saved to your account",
        });
      } catch {
        mergedRef.current = false;
      }
    })();
  }, [isPending, isSignedIn, queryClient]);

  React.useEffect(() => {
    if (!isSignedIn) {
      mergedRef.current = false;
    }
  }, [isSignedIn]);

  return null;
}

/**
 * Server-backed cart with optimistic mutations + guest→user merge.
 */
export function CartProvider({ children }: { children: React.ReactNode }) {
  const queryClient = useQueryClient();
  const migratedRef = React.useRef(false);

  const cartQuery = useQuery({
    queryKey: cartQueryKey,
    queryFn: fetchCart,
    staleTime: 30_000,
  });

  const addMutation = useMutation({
    mutationFn: (input: AddItemInput) =>
      apiAddCartItem({
        variantId: input.variantId,
        quantity: input.quantity,
      }),
    onMutate: async (variables) => {
      await queryClient.cancelQueries({ queryKey: cartQueryKey });
      const previous = queryClient.getQueryData<CartView>(cartQueryKey);
      const base = previous ?? emptyCart();
      queryClient.setQueryData(
        cartQueryKey,
        applyOptimisticAdd(
          base,
          variables.variantId,
          variables.quantity ?? 1,
          variables.optimistic,
        ),
      );
      return { previous };
    },
    onError: (error, _vars, context) => {
      if (context?.previous) {
        queryClient.setQueryData(cartQueryKey, context.previous);
      }
      toast.error(error instanceof Error ? error.message : "Could not add to cart");
    },
    onSuccess: (cart) => {
      queryClient.setQueryData(cartQueryKey, cart);
    },
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey: cartQueryKey });
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({
      variantId,
      quantity,
    }: {
      variantId: string;
      quantity: number;
    }) => apiUpdateCartItem(variantId, quantity),
    onMutate: async ({ variantId, quantity }) => {
      await queryClient.cancelQueries({ queryKey: cartQueryKey });
      const previous = queryClient.getQueryData<CartView>(cartQueryKey);
      if (previous) {
        queryClient.setQueryData(
          cartQueryKey,
          applyOptimisticQuantity(previous, variantId, quantity),
        );
      }
      return { previous };
    },
    onError: (error, _vars, context) => {
      if (context?.previous) {
        queryClient.setQueryData(cartQueryKey, context.previous);
      }
      toast.error(
        error instanceof Error ? error.message : "Could not update cart",
      );
    },
    onSuccess: (cart) => {
      queryClient.setQueryData(cartQueryKey, cart);
    },
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey: cartQueryKey });
    },
  });

  const removeMutation = useMutation({
    mutationFn: apiRemoveCartItem,
    onMutate: async (variantId) => {
      await queryClient.cancelQueries({ queryKey: cartQueryKey });
      const previous = queryClient.getQueryData<CartView>(cartQueryKey);
      if (previous) {
        queryClient.setQueryData(
          cartQueryKey,
          applyOptimisticQuantity(previous, variantId, 0),
        );
      }
      return { previous };
    },
    onError: (error, _vars, context) => {
      if (context?.previous) {
        queryClient.setQueryData(cartQueryKey, context.previous);
      }
      toast.error(
        error instanceof Error ? error.message : "Could not remove item",
      );
    },
    onSuccess: (cart) => {
      queryClient.setQueryData(cartQueryKey, cart);
    },
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey: cartQueryKey });
    },
  });

  const clearMutation = useMutation({
    mutationFn: apiClearCart,
    onMutate: async () => {
      await queryClient.cancelQueries({ queryKey: cartQueryKey });
      const previous = queryClient.getQueryData<CartView>(cartQueryKey);
      queryClient.setQueryData(cartQueryKey, emptyCart());
      return { previous };
    },
    onError: (error, _vars, context) => {
      if (context?.previous) {
        queryClient.setQueryData(cartQueryKey, context.previous);
      }
      toast.error(
        error instanceof Error ? error.message : "Could not clear cart",
      );
    },
    onSuccess: (cart) => {
      queryClient.setQueryData(cartQueryKey, cart);
    },
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey: cartQueryKey });
    },
  });

  React.useEffect(() => {
    if (!cartQuery.isSuccess || migratedRef.current) {
      return;
    }
    migratedRef.current = true;
    const legacy = readLegacyLines();
    if (legacy.length === 0) {
      return;
    }
    void (async () => {
      try {
        const cart = await apiMigrateLegacyCart(
          legacy.map((line) => ({
            variantId: line.variantId,
            quantity: line.quantity,
          })),
        );
        queryClient.setQueryData(cartQueryKey, cart);
        clearLegacyStorage();
      } catch {
        migratedRef.current = false;
      }
    })();
  }, [cartQuery.isSuccess, queryClient]);

  const cart = cartQuery.data ?? null;
  const itemCount = cart?.totals.itemCount ?? 0;

  const value = React.useMemo<CartContextValue>(
    () => ({
      cart,
      lines: cart?.lines ?? [],
      itemCount,
      isReady: cartQuery.isSuccess || cartQuery.isError,
      isFetching: cartQuery.isFetching,
      isMutating:
        addMutation.isPending ||
        updateMutation.isPending ||
        removeMutation.isPending ||
        clearMutation.isPending,
      addItem: async (input) => {
        await addMutation.mutateAsync(input);
      },
      updateQuantity: async (variantId, quantity) => {
        await updateMutation.mutateAsync({ variantId, quantity });
      },
      removeItem: async (variantId) => {
        await removeMutation.mutateAsync(variantId);
      },
      clear: async () => {
        await clearMutation.mutateAsync();
      },
      refresh: async () => {
        await queryClient.invalidateQueries({ queryKey: cartQueryKey });
      },
    }),
    [
      cart,
      itemCount,
      cartQuery.isSuccess,
      cartQuery.isError,
      cartQuery.isFetching,
      addMutation,
      updateMutation,
      removeMutation,
      clearMutation,
      queryClient,
    ],
  );

  return (
    <CartContext.Provider value={value}>
      <CartMergeBridge />
      {children}
    </CartContext.Provider>
  );
}

export function useCart(): CartContextValue {
  const ctx = React.useContext(CartContext);
  if (!ctx) {
    throw new Error("useCart must be used within CartProvider");
  }
  return ctx;
}
