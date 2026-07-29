"use client";

import { Heart } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useState, useSyncExternalStore } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import type { ProductListItem } from "@/features/catalog/types";
import { SaveForLaterDialog } from "@/features/identity/components/save-for-later-dialog";
import { ProductPrice } from "@/features/storefront/components/product-price";
import {
  readWishlistIds,
  subscribeWishlist,
  toggleWishlistId,
} from "@/features/storefront/lib/wishlist-storage";
import { useSession } from "@/lib/auth/client";
import { cn } from "@/lib/utils";

type ProductCardProps = {
  product: ProductListItem;
  priority?: boolean;
  sizes?: string;
  layout?: "grid" | "list";
  /** @deprecated Dense mode — luxury listing ignores this. */
  compact?: boolean;
};

/**
 * Compact luxury catalogue card — 4:5 media, hover zoom / swap / wishlist.
 */
export function ProductCard({
  product,
  priority = false,
  sizes = "(min-width: 1600px) 14vw, (min-width: 1024px) 20vw, (min-width: 640px) 30vw, 46vw",
  layout = "grid",
}: ProductCardProps) {
  const href = `/products/${product.slug}`;
  const { data: session } = useSession();
  const [guestSaveOpen, setGuestSaveOpen] = useState(false);

  const wishlisted = useSyncExternalStore(
    subscribeWishlist,
    () => readWishlistIds().includes(product.id),
    () => false,
  );

  const secondary = product.secondaryImageUrl;

  function onWishlist(event: React.MouseEvent) {
    event.preventDefault();
    event.stopPropagation();
    if (!session?.user) {
      setGuestSaveOpen(true);
      return;
    }
    const saved = toggleWishlistId(product.id);
    toast.success(saved ? "Saved for later" : "Removed from saved");
  }

  function saveLocally() {
    toggleWishlistId(product.id);
    setGuestSaveOpen(false);
    toast.success("Saved on this device");
  }

  if (layout === "list") {
    return (
      <>
        <article className="group relative flex items-center gap-4 sm:gap-5">
          <Link
            href={href}
            className="relative block size-[5.5rem] shrink-0 overflow-hidden bg-surface-muted sm:size-[6.5rem]"
            aria-label={product.name}
          >
            {product.primaryImageUrl ? (
              <Image
                src={product.primaryImageUrl}
                alt=""
                fill
                sizes={sizes}
                className="object-cover"
                unoptimized={product.primaryImageUrl.startsWith("/uploads/")}
              />
            ) : null}
          </Link>
          <div className="flex min-w-0 flex-1 flex-col gap-1">
            <Link
              href={href}
              className="truncate text-[0.8125rem] font-medium tracking-tight text-text-primary underline-offset-4 hover:underline"
            >
              {product.name}
            </Link>
            <ProductPrice
              priceAmount={product.priceAmount}
              compareAtAmount={product.compareAtAmount}
              size="sm"
            />
          </div>
        </article>
        <SaveForLaterDialog
          open={guestSaveOpen}
          onOpenChange={setGuestSaveOpen}
          onSaveLocally={saveLocally}
          callbackUrl={href}
        />
      </>
    );
  }

  return (
    <>
      <article className="group relative flex h-full flex-col gap-1">
        <div className="relative overflow-hidden bg-surface-muted">
          <Link
            href={href}
            className="relative block aspect-square w-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1"
            aria-label={product.name}
          >
            {product.primaryImageUrl ? (
              <>
                <Image
                  src={product.primaryImageUrl}
                  alt=""
                  fill
                  sizes={sizes}
                  priority={priority}
                  loading={priority ? undefined : "lazy"}
                  className={cn(
                    "object-cover transition-[opacity,transform] duration-500 ease-brand",
                    "motion-safe:group-hover:scale-[1.03]",
                    secondary && "group-hover:opacity-0",
                  )}
                  unoptimized={product.primaryImageUrl.startsWith("/uploads/")}
                />
                {secondary ? (
                  <Image
                    src={secondary}
                    alt=""
                    fill
                    sizes={sizes}
                    loading="lazy"
                    className="object-cover opacity-0 transition-[opacity,transform] duration-500 ease-brand group-hover:opacity-100 motion-safe:group-hover:scale-[1.03]"
                    unoptimized={secondary.startsWith("/uploads/")}
                  />
                ) : null}
              </>
            ) : (
              <span className="absolute inset-0 flex items-end p-3 text-eyebrow text-text-secondary uppercase">
                {product.name}
              </span>
            )}
          </Link>

          <div className="absolute inset-x-0 top-0 flex justify-end p-1.5">
            <Button
              type="button"
              variant="secondary"
              size="sm"
              className="size-7 rounded-full border-0 bg-transparent p-0 text-text-primary shadow-none hover:bg-background/80"
              aria-label={wishlisted ? "Remove from wishlist" : "Add to wishlist"}
              aria-pressed={wishlisted}
              onClick={onWishlist}
            >
              <Heart
                className={cn(
                  "size-3.5",
                  wishlisted && "fill-current text-text-primary",
                )}
                strokeWidth={1.5}
              />
            </Button>
          </div>
        </div>

        <div className="flex min-w-0 flex-col gap-0.5">
          <Link
            href={href}
            className="truncate text-[0.6875rem] font-medium tracking-tight text-text-primary underline-offset-4 transition-colors group-hover:underline focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
          >
            {product.name}
          </Link>
          <ProductPrice
            priceAmount={product.priceAmount}
            compareAtAmount={product.compareAtAmount}
            size="sm"
          />
        </div>
      </article>

      <SaveForLaterDialog
        open={guestSaveOpen}
        onOpenChange={setGuestSaveOpen}
        onSaveLocally={saveLocally}
        callbackUrl={href}
      />
    </>
  );
}
