import type { ReactNode } from "react";

import { Band } from "@/components/editorial";
import { CategoriesSection } from "@/features/marketing/components/sections/categories-section";
import { FeaturedProductsSection } from "@/features/marketing/components/sections/featured-products-section";
import { HeroSection } from "@/features/marketing/components/sections/hero-section";
import { NewsletterBand } from "@/features/marketing/components/sections/newsletter-band";
import { TestimonialsSection } from "@/features/marketing/components/sections/testimonials-section";
import { TrustStrip } from "@/features/marketing/components/sections/trust-strip";
import type {
  CategoriesContent,
  FeaturedProductsContent,
  HeroContent,
  HomepageSectionView,
  TestimonialsContent,
} from "@/features/marketing/types";

type HomepageRendererProps = {
  sections: HomepageSectionView[];
  previewBanner?: string | null;
  /** @deprecated Competing mid-page banners are no longer composed. */
  midSlot?: ReactNode;
};

type RenderBlock =
  | { kind: "featured-group"; id: string; sections: HomepageSectionView[] }
  | { kind: "section"; section: HomepageSectionView };

/**
 * Collapse consecutive FEATURED_PRODUCTS into one tabbed discovery strip.
 */
function composeBlocks(sections: HomepageSectionView[]): RenderBlock[] {
  const blocks: RenderBlock[] = [];

  for (const section of sections) {
    if (section.type === "FEATURED_PRODUCTS") {
      const last = blocks[blocks.length - 1];
      if (last?.kind === "featured-group") {
        last.sections.push(section);
      } else {
        blocks.push({
          kind: "featured-group",
          id: section.id,
          sections: [section],
        });
      }
      continue;
    }
    // Promo and trust were retired from the homepage close — skip if present.
    if (section.type === "PROMO") continue;
    blocks.push({ kind: "section", section });
  }

  return blocks;
}

/**
 * Homepage — short store walk.
 *
 * Hero → categories → tabbed products → testimonials → newsletter.
 */
export function HomepageRenderer({
  sections,
  previewBanner,
}: HomepageRendererProps) {
  const enabled = sections
    .filter((section) => section.enabled)
    .sort((a, b) => a.sortOrder - b.sortOrder);

  const firstHeroId = enabled.find((section) => section.type === "HERO")?.id;
  const blocks = composeBlocks(enabled);

  return (
    <div className="flex w-full min-w-0 flex-1 flex-col overflow-x-clip pb-10 md:pb-10">
      {previewBanner ? (
        <Band flush className="pt-4">
          <p className="border-l-2 border-warning bg-warning/8 px-4 py-3 text-caption text-text-primary">
            {previewBanner}
          </p>
        </Band>
      ) : null}

      {blocks.map((block, index) => {
        if (block.kind === "featured-group") {
          return (
            <div key={block.id} className="contents">
              {/*
                Categories → products: hairline + modest pad.
                Space alone is too weak at the compact band-gap; a full-measure
                rule is the system separator (see Band docs).
              */}
              <Band
                flush={false}
                className="border-t border-rule pt-6 md:pt-6"
              >
                <FeaturedProductsSection
                  collections={block.sections.map(
                    (section) => section.content as FeaturedProductsContent,
                  )}
                />
              </Band>
              {/* Muted paper band — atmospheric break before intent + trust */}
              <div className="mt-5 w-full min-w-0 bg-surface-muted md:mt-(--band-gap)">
                <div className="mx-auto w-full min-w-0 max-w-(--content-max) px-(--content-pad) py-5 md:py-5">
                  <TrustStrip />
                </div>
              </div>
            </div>
          );
        }

        const { section } = block;
        let body: ReactNode = null;
        let bleed = false;

        switch (section.type) {
          case "HERO": {
            if (section.id !== firstHeroId) {
              return null;
            }
            body = (
              <HeroSection
                content={section.content as HeroContent}
                headingLevel={1}
                priority={index === 0}
              />
            );
            bleed = true;
            break;
          }
          case "CATEGORIES":
            body = (
              <CategoriesSection
                content={section.content as CategoriesContent}
              />
            );
            break;
          case "TESTIMONIALS":
            body = (
              <TestimonialsSection
                content={section.content as TestimonialsContent}
              />
            );
            break;
          default:
            body = null;
        }

        if (!body) return null;

        return (
          <div key={section.id} className="contents">
            {bleed ? body : <Band flush={false}>{body}</Band>}
          </div>
        );
      })}

      {/* Full-bleed ink newsletter — atmospheric close before the footer */}
      <div className="mt-5 w-full md:mt-5">
        <NewsletterBand />
      </div>
    </div>
  );
}
