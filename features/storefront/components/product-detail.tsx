"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Heart, Minus, Plus, ShoppingBag, Star } from "lucide-react";

import { Button } from "@/components/ui/button";
import { pdpConfig } from "@/config/pdp.config";
import { useCart } from "@/features/cart/components";
import { notifyAddedToCart } from "@/features/cart/lib/notify-added-to-cart";
import { SaveForLaterDialog } from "@/features/identity/components/save-for-later-dialog";
import type { PublicVariantAvailability } from "@/features/inventory";
import { useSession } from "@/lib/auth/client";
import { BuyBar } from "@/features/storefront/components/buy-bar";
import { ProductAvailability } from "@/features/storefront/components/product-availability";
import { ProductGallery } from "@/features/storefront/components/product-gallery";
import { ProductPrice } from "@/features/storefront/components/product-price";
import { PdpTrustBadges } from "@/features/storefront/components/pdp-trust-badges";
import { ProductVariantPicker } from "@/features/storefront/components/product-variant-picker";
import { trackRecentlyViewed } from "@/features/storefront/lib/recently-viewed";
import {
  readWishlistIds,
  subscribeWishlist,
  toggleWishlistId,
} from "@/features/storefront/lib/wishlist-storage";
import type { ProductDetailData } from "@/features/storefront/types/product-detail";

type ProductDetailProps = {
  detail: ProductDetailData;
  ratingAverage?: number;
  ratingCount?: number;
  departmentName?: string | null;
};

type AvailabilityEnvelope = {
  success: boolean;
  data?: PublicVariantAvailability;
  error?: { message?: string };
};

function pickDefaultVariantId(detail: ProductDetailData): string {
  const preferred =
    detail.variants.find((variant) => variant.isDefault) ?? detail.variants[0];
  return preferred?.id ?? "";
}

/**
 * Hero purchase experience — 52/48 gallery + sticky buy panel.
 */
export function ProductDetail({
  detail,
  ratingAverage = 0,
  ratingCount = 0,
  departmentName = null,
}: ProductDetailProps) {
  const router = useRouter();
  const { addItem } = useCart();
  const { data: session } = useSession();
  const [selectedVariantId, setSelectedVariantId] = React.useState(() =>
    pickDefaultVariantId(detail),
  );
  const [quantity, setQuantity] = React.useState(1);
  const [availabilityMap, setAvailabilityMap] = React.useState(
    detail.initialAvailability,
  );
  const [fetchingId, setFetchingId] = React.useState<string | null>(null);
  const [stockError, setStockError] = React.useState<string | null>(null);
  const [adding, setAdding] = React.useState(false);
  const [buyingNow, setBuyingNow] = React.useState(false);
  const [buyBarVisible, setBuyBarVisible] = React.useState(false);
  const [saveDialogOpen, setSaveDialogOpen] = React.useState(false);
  const ctaRef = React.useRef<HTMLDivElement>(null);

  const wishlisted = React.useSyncExternalStore(
    subscribeWishlist,
    () => readWishlistIds().includes(detail.id),
    () => false,
  );

  const selectedVariant =
    detail.variants.find((variant) => variant.id === selectedVariantId) ??
    detail.variants[0];

  const availability: PublicVariantAvailability | null = selectedVariant
    ? (availabilityMap[selectedVariant.id] ?? null)
    : null;

  const stockLoading = fetchingId === selectedVariantId;

  React.useEffect(() => {
    const primary =
      detail.images.find((image) => image.isPrimary) ?? detail.images[0];
    trackRecentlyViewed({
      id: detail.id,
      slug: detail.slug,
      name: detail.name,
      priceAmount: selectedVariant?.priceAmount ?? 0,
      compareAtAmount: selectedVariant?.compareAtAmount ?? null,
      primaryImageUrl: primary?.url ?? null,
      defaultVariantId: selectedVariant?.id ?? null,
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps -- track once per product
  }, [detail.id]);

  React.useEffect(() => {
    if (!selectedVariantId) return;
    if (availabilityMap[selectedVariantId]) return;

    let cancelled = false;

    void (async () => {
      setFetchingId(selectedVariantId);
      setStockError(null);
      try {
        const response = await fetch(
          `/api/inventory/availability/${selectedVariantId}`,
        );
        const payload = (await response.json()) as AvailabilityEnvelope;
        if (cancelled) return;
        if (!payload.success || !payload.data) {
          setStockError(
            payload.error?.message ?? "Could not load stock status",
          );
          return;
        }
        setAvailabilityMap((prev) => ({
          ...prev,
          [selectedVariantId]: payload.data!,
        }));
      } catch {
        if (!cancelled) setStockError("Could not load stock status");
      } finally {
        if (!cancelled) setFetchingId(null);
      }
    })();

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- intentional cache key
  }, [selectedVariantId]);

  const maxQty =
    availability?.trackInventory && availability.isInStock
      ? Math.max(1, availability.available)
      : 99;

  const clampedQuantity = Math.min(Math.max(1, quantity), maxQty);
  if (clampedQuantity !== quantity) {
    setQuantity(clampedQuantity);
  }

  React.useEffect(() => {
    const node = ctaRef.current;
    if (!node) return;

    const HEADER_OFFSET = 56;

    const update = () => {
      const rect = node.getBoundingClientRect();
      // Show once the primary CTA clears the sticky header band.
      setBuyBarVisible(rect.bottom < HEADER_OFFSET);
    };

    update();
    const observer = new IntersectionObserver(update, {
      rootMargin: `-${HEADER_OFFSET}px 0px 0px 0px`,
      threshold: [0, 0.01, 1],
    });
    observer.observe(node);
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);

  const canPurchase =
    Boolean(selectedVariant) &&
    !stockLoading &&
    !stockError &&
    (availability?.isInStock ?? false);

  const compareAt =
    selectedVariant?.compareAtAmount != null &&
    selectedVariant.compareAtAmount > selectedVariant.priceAmount
      ? selectedVariant.compareAtAmount
      : null;

  async function addToBag() {
    if (!selectedVariant || !canPurchase) return;
    const primaryImage =
      detail.images.find((image) => image.isPrimary) ?? detail.images[0];
    await addItem({
      variantId: selectedVariant.id,
      quantity: clampedQuantity,
      optimistic: {
        productId: detail.id,
        productSlug: detail.slug,
        productName: detail.name,
        variantName: selectedVariant.name,
        sku: selectedVariant.sku,
        unitPriceAmount: selectedVariant.priceAmount,
        compareAtAmount: selectedVariant.compareAtAmount,
        imageUrl: primaryImage?.url ?? null,
      },
    });
  }

  async function handleAddToCart() {
    if (!selectedVariant || !canPurchase) return;
    setAdding(true);
    try {
      await addToBag();
      notifyAddedToCart({
        description: `${detail.name} · ${selectedVariant.name}`,
        onGoToCart: () => router.push("/cart"),
      });
    } catch {
      /* CartProvider toast */
    } finally {
      setAdding(false);
    }
  }

  async function handleBuyNow() {
    if (!selectedVariant || !canPurchase) return;
    setBuyingNow(true);
    try {
      await addToBag();
      router.push(session?.user ? "/checkout" : "/checkout/continue");
    } catch {
      /* CartProvider toast */
    } finally {
      setBuyingNow(false);
    }
  }

  function persistWishlistLocally() {
    const saved = toggleWishlistId(detail.id);
    toast.success(saved ? "Saved for later" : "Removed from saved");
  }

  function handleWishlist() {
    if (wishlisted) {
      persistWishlistLocally();
      return;
    }

    if (session?.user) {
      persistWishlistLocally();
      return;
    }

    try {
      if (window.sessionStorage.getItem("commerce-os:wishlist-local-ok") === "1") {
        persistWishlistLocally();
        return;
      }
    } catch {
      /* ignore */
    }

    setSaveDialogOpen(true);
  }

  return (
    <>
      {/* 52% gallery / 48% sticky purchase — shared page grid */}
      <div className="grid items-start gap-7 md:grid-cols-[minmax(0,13fr)_minmax(0,12fr)] md:gap-7">
        <div className="min-w-0 md:sticky md:top-20 md:self-start">
          <ProductGallery
            productName={detail.name}
            images={detail.images}
            wishlisted={wishlisted}
            onWishlist={handleWishlist}
          />
        </div>

        <div className="flex min-w-0 flex-col gap-4 md:sticky md:top-20 md:self-start">
          {/* Title · rating · price */}
          <div className="flex flex-col gap-2">
            {departmentName ? (
              <p className="text-[0.8125rem] font-medium tracking-[0.12em] text-text-secondary uppercase">
                {departmentName}
              </p>
            ) : null}

            <h1 className="font-display text-[clamp(1.75rem,3vw,2.5rem)] font-semibold tracking-[-0.03em] text-balance text-text-primary">
              {detail.name}
            </h1>

            {ratingCount > 0 ? (
              <div className="flex flex-wrap items-center gap-2">
                <div
                  className="flex items-center gap-0.5"
                  aria-label={`${ratingAverage} of 5 stars`}
                >
                  {Array.from({ length: 5 }).map((_, index) => (
                    <Star
                      key={index}
                      className={
                        index < Math.round(ratingAverage)
                          ? "size-3.5 fill-text-primary text-text-primary"
                          : "size-3.5 text-border"
                      }
                      strokeWidth={1.25}
                      aria-hidden
                    />
                  ))}
                </div>
                <span className="text-[0.8125rem] text-text-secondary" data-numeric>
                  {ratingAverage.toFixed(1)} ({ratingCount}{" "}
                  {ratingCount === 1 ? "review" : "reviews"})
                </span>
              </div>
            ) : null}

            <div>
              <ProductPrice
                priceAmount={selectedVariant?.priceAmount ?? 0}
                compareAtAmount={compareAt}
                size="lg"
              />
            </div>
          </div>

          {/* Availability */}
          <ProductAvailability
            availability={availability}
            isLoading={stockLoading}
            error={stockError}
          />

          {/* Variants */}
          <ProductVariantPicker
            variants={detail.variants}
            selectedId={selectedVariant?.id ?? ""}
            onSelect={setSelectedVariantId}
          />

          {/* Quantity */}
          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="pdp-quantity"
              className="text-[0.8125rem] font-medium tracking-[0.1em] text-text-secondary uppercase"
            >
              Qty
            </label>
            <div className="flex items-center">
              <Button
                type="button"
                variant="outline"
                size="icon"
                className="size-9 rounded-sm"
                aria-label="Decrease quantity"
                disabled={!canPurchase || clampedQuantity <= 1}
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
              >
                <Minus className="size-3.5" strokeWidth={1.5} aria-hidden />
              </Button>
              <input
                id="pdp-quantity"
                type="number"
                inputMode="numeric"
                min={1}
                max={maxQty}
                value={clampedQuantity}
                disabled={!canPurchase}
                onChange={(event) => {
                  const next = Number.parseInt(event.target.value, 10);
                  if (Number.isNaN(next)) return;
                  setQuantity(Math.min(maxQty, Math.max(1, next)));
                }}
                className="-mx-px h-9 w-11 border border-border bg-background text-center text-[0.8125rem] text-text-primary focus-visible:relative focus-visible:z-10 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none disabled:opacity-50"
                data-numeric
              />
              <Button
                type="button"
                variant="outline"
                size="icon"
                className="size-9 rounded-sm"
                aria-label="Increase quantity"
                disabled={!canPurchase || clampedQuantity >= maxQty}
                onClick={() => setQuantity((q) => Math.min(maxQty, q + 1))}
              >
                <Plus className="size-3.5" strokeWidth={1.5} aria-hidden />
              </Button>
            </div>
          </div>

          {/* CTAs — equal secondary widths. Observer watches primary only so the
              floating buy card appears as soon as Add to bag leaves the fold. */}
          <div className="flex flex-col gap-2">
            <div ref={ctaRef}>
              <Button
                type="button"
                size="lg"
                className="h-11 w-full rounded-sm text-[0.8125rem]"
                disabled={!canPurchase || adding}
                onClick={() => void handleAddToCart()}
              >
                <ShoppingBag className="size-3.5" strokeWidth={1.5} aria-hidden />
                {adding ? "Adding…" : pdpConfig.cta.addToBag}
              </Button>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <Button
                type="button"
                variant="outline"
                size="default"
                className="h-10 w-full rounded-sm border-text-primary/80 text-[0.75rem]"
                disabled={!canPurchase || buyingNow}
                onClick={() => void handleBuyNow()}
              >
                {buyingNow ? "…" : pdpConfig.cta.buyNow}
              </Button>
              <Button
                type="button"
                variant="outline"
                size="default"
                className="h-10 w-full rounded-sm border-text-primary/80 text-[0.75rem]"
                onClick={handleWishlist}
                aria-pressed={wishlisted}
              >
                <Heart
                  className={
                    wishlisted
                      ? "size-3.5 fill-text-primary text-text-primary"
                      : "size-3.5"
                  }
                  strokeWidth={1.5}
                  aria-hidden
                />
                {wishlisted
                  ? pdpConfig.cta.wishlistSaved
                  : pdpConfig.cta.wishlistSave}
              </Button>
            </div>
          </div>

          {detail.description ? (
            <p className="text-[0.9375rem] leading-relaxed text-pretty text-text-secondary md:text-[1rem]">
              {detail.description}
            </p>
          ) : null}

          <PdpTrustBadges />
        </div>
      </div>

      <BuyBar
        priceAmount={selectedVariant?.priceAmount ?? 0}
        compareAtAmount={compareAt}
        variantLabel={selectedVariant?.name}
        disabled={!canPurchase}
        adding={adding}
        onAdd={() => void handleAddToCart()}
        visible={buyBarVisible}
      />

      <SaveForLaterDialog
        open={saveDialogOpen}
        onOpenChange={setSaveDialogOpen}
        callbackUrl={`/products/${detail.slug}`}
        onSaveLocally={() => {
          try {
            window.sessionStorage.setItem("commerce-os:wishlist-local-ok", "1");
          } catch {
            /* ignore */
          }
          persistWishlistLocally();
        }}
      />
    </>
  );
}
