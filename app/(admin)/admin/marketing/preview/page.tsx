import { HomepageRenderer } from "@/features/marketing/components/storefront";
import { getHomepagePreview } from "@/features/marketing/services";
import { requireAuthenticatedIdentity } from "@/features/identity/services";

/**
 * Draft homepage preview for business owners.
 */
export default async function HomepagePreviewPage() {
  const identity = await requireAuthenticatedIdentity();
  const preview = await getHomepagePreview(identity);

  return (
    <HomepageRenderer
      sections={preview.sections}
      previewBanner="Draft preview — not live until you publish."
    />
  );
}
