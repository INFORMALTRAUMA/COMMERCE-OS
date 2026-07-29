import type { Metadata } from "next";

import { appConfig } from "@/config/app.config";
import { HomepageRenderer } from "@/features/marketing/components/storefront";
import { getPublishedHomepage } from "@/features/marketing/services";

export const metadata: Metadata = {
  title: "Shop",
  description: `Browse products from ${appConfig.name}.`,
  openGraph: {
    title: `${appConfig.name} · Shop`,
    description: appConfig.description,
  },
};

/**
 * Storefront homepage — one editorial hero, then supporting bands.
 *
 * Competing mid-page banner carousels are intentionally omitted: a second
 * full-bleed image fights the hero and flattens hierarchy.
 */
export default async function HomePage() {
  const homepage = await getPublishedHomepage();

  return <HomepageRenderer sections={homepage.sections} />;
}
