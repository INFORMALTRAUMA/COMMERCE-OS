import { StorefrontChrome } from "@/components/layout/storefront-chrome";
import { StorefrontFooter } from "@/components/layout/storefront-footer";
import { StorefrontHeader } from "@/components/layout/storefront-header";
import { StorefrontMarketingStrip } from "@/components/layout/storefront-marketing-strip";
import {
  getResolvedBrandTheme,
  resolveBrandIdentity,
} from "@/features/branding/services";
import { listPublicCategoryTree } from "@/features/catalog/services";
import { CommerceSpotlight } from "@/features/marketing/components/commerce-spotlight";
import { getPublishedSpotlights } from "@/features/marketing/services/spotlight.service";
import { Plan } from "@/features/navigation/components/plan";
import { PlanProvider } from "@/features/navigation/components/plan-provider";
import { getPublishedStorefrontNavigation } from "@/features/navigation/services";

/**
 * Storefront application shell — mobile-first shopping chrome.
 *
 * Commerce Spotlight sits under the header on browse/home surfaces. Task
 * pages (catalogue, cart, account) stay quiet so the work UI can feel product-grade.
 * Checkout defers the footer below the fold (see StorefrontChrome).
 * Bottom tab bar is intentionally omitted — header + Plan cover mobile nav.
 */
export async function StorefrontShell({
  children,
}: {
  children: React.ReactNode;
}) {
  const [nav, theme, departments, spotlights] = await Promise.all([
    getPublishedStorefrontNavigation(),
    getResolvedBrandTheme(),
    listPublicCategoryTree(),
    getPublishedSpotlights(),
  ]);
  const identity = resolveBrandIdentity(theme);

  return (
    <PlanProvider>
      <StorefrontChrome
        header={
          <StorefrontHeader
            brandName={identity.displayName}
            logoUrl={identity.logoUrl}
            departments={departments}
          />
        }
        strip={
          <StorefrontMarketingStrip>
            <CommerceSpotlight data={spotlights} />
          </StorefrontMarketingStrip>
        }
        footer={
          <StorefrontFooter
            items={nav.footer.items}
            brandName={identity.displayName}
            tagline={identity.tagline}
          />
        }
        bottomNav={null}
        plan={<Plan departments={departments} />}
      >
        {children}
      </StorefrontChrome>
    </PlanProvider>
  );
}
