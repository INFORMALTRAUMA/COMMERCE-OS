import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { appConfig } from "@/config/app.config";
import { getPublicProductDetail } from "@/features/catalog/services";
import { getPublicVariantAvailability } from "@/features/inventory/services";
import { ProductCard } from "@/features/storefront/components/product-card";
import { ProductDetail } from "@/features/storefront/components/product-detail";
import { ProductDetailBreadcrumbs } from "@/features/storefront/components/product-detail-breadcrumbs";
import { PdpBackButton } from "@/features/storefront/components/pdp-back-button";
import { PdpFeaturesSection } from "@/features/storefront/components/pdp-features-section";
import { PdpInfoAccordions } from "@/features/storefront/components/pdp-info-accordions";
import { PdpReviewsSection } from "@/features/storefront/components/pdp-reviews-section";
import { PdpStorySection } from "@/features/storefront/components/pdp-story-section";
import { RecentlyViewedRail } from "@/features/storefront/components/recently-viewed-rail";
import {
  getAverageRating,
  getReviewsForProduct,
} from "@/features/storefront/lib/pdp-reviews";
import type { ProductDetailData } from "@/features/storefront/types/product-detail";
import { AppError } from "@/lib/errors";
import { createLogger } from "@/lib/logging";

const log = createLogger("storefront.pdp");

/** Single continuous measure — 1440px, shared by every PDP section. */
const PDP_MAX = "max-w-[90rem]";
const PDP_PAD = "px-3 md:px-4 lg:px-5";

type ProductDetailPageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({
  params,
}: ProductDetailPageProps): Promise<Metadata> {
  const { slug } = await params;
  try {
    const { product } = await getPublicProductDetail(slug);
    return {
      title: product.name,
      description:
        product.description?.slice(0, 160) ??
        `Buy ${product.name} at ${appConfig.name}.`,
      openGraph: {
        title: `${product.name} · ${appConfig.name}`,
        description: product.description?.slice(0, 160) ?? undefined,
        images: product.images[0]?.url
          ? [{ url: product.images[0].url }]
          : undefined,
      },
    };
  } catch {
    return { title: "Product" };
  }
}

/**
 * PDP — one continuous premium layout on a shared 1440px grid.
 */
export default async function ProductDetailPage({
  params,
}: ProductDetailPageProps) {
  const { slug } = await params;

  let detail;
  try {
    detail = await getPublicProductDetail(slug);
  } catch (error) {
    if (error instanceof AppError && error.statusCode === 404) {
      notFound();
    }
    throw error;
  }

  const { product, breadcrumbs, related, specifications } = detail;

  const defaultVariant =
    product.variants.find((variant) => variant.isDefault) ??
    product.variants[0];

  const variantsToPrefetch = defaultVariant
    ? [
        defaultVariant,
        ...product.variants.filter((v) => v.id !== defaultVariant.id),
      ].slice(0, 4)
    : [];

  const availabilityEntries = await Promise.all(
    variantsToPrefetch.map(async (variant) => {
      try {
        const availability = await getPublicVariantAvailability(variant.id);
        return [variant.id, availability] as const;
      } catch (error) {
        log.warn(
          { variantId: variant.id, err: error },
          "Failed to prefetch variant availability",
        );
        return null;
      }
    }),
  );

  const initialAvailability: ProductDetailData["initialAvailability"] = {};
  for (const entry of availabilityEntries) {
    if (entry) {
      initialAvailability[entry[0]] = entry[1];
    }
  }

  const viewModel: ProductDetailData = {
    id: product.id,
    name: product.name,
    slug: product.slug,
    description: product.description,
    images: product.images,
    variants: product.variants,
    specifications,
    initialAvailability,
  };

  const departmentName = breadcrumbs.at(-1)?.name ?? null;
  const { average, count } = getAverageRating(product.slug);
  const productReviews = getReviewsForProduct(product.slug);

  const primaryImage =
    product.images.find((image) => image.isPrimary) ?? product.images[0];
  const storyImage =
    product.images.find((image) => !image.isPrimary) ?? primaryImage;

  const relatedProducts = related.slice(0, 10);

  return (
    <div className="flex w-full min-w-0 flex-1 flex-col">
      <div
        className={`mx-auto mb-8 w-full min-w-0 ${PDP_MAX} ${PDP_PAD} pt-2.5 pb-24 md:mb-10 md:pb-0 md:pt-3`}
      >
        <PdpBackButton />
        <div className="hidden md:block">
          <ProductDetailBreadcrumbs
            productName={product.name}
            breadcrumbs={breadcrumbs}
          />
        </div>

        <div className="mt-4">
          <ProductDetail
            detail={viewModel}
            ratingAverage={average}
            ratingCount={count}
            departmentName={departmentName}
          />
        </div>

        <PdpStorySection
          productName={product.name}
          description={product.description}
          imageUrl={storyImage?.url ?? null}
          imageAlt={storyImage?.alt ?? product.name}
        />

        <PdpFeaturesSection />

        <PdpInfoAccordions specifications={specifications} />

        <PdpReviewsSection
          reviews={productReviews}
          average={average}
          count={count}
          productImageUrl={primaryImage?.url ?? null}
          productName={product.name}
        />

        {relatedProducts.length > 0 ? (
          <section
            aria-labelledby="pdp-related-heading"
            className="border-t border-rule pt-[4.5rem]"
          >
            <div className="mb-5 flex items-end justify-between gap-3">
              <h2
                id="pdp-related-heading"
                className="font-display text-[1.75rem] font-semibold tracking-[-0.03em] text-text-primary"
              >
                You may also like
              </h2>
              <Link
                href="/products"
                className="text-[0.8125rem] text-text-secondary underline-offset-4 hover:text-text-primary hover:underline"
              >
                View all
              </Link>
            </div>
            <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
              {relatedProducts.map((item, index) => (
                <li key={item.id} className="min-w-0">
                  <ProductCard
                    product={item}
                    priority={index < 4}
                    compact
                    sizes="(min-width: 1280px) 16vw, (min-width: 768px) 22vw, 45vw"
                  />
                </li>
              ))}
            </ul>
          </section>
        ) : null}

        <div className="border-t border-rule pt-[4.5rem]">
          <RecentlyViewedRail excludeProductId={product.id} />
        </div>
      </div>
    </div>
  );
}
