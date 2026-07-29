import { brandThemeToCssVariables } from "@/features/branding/lib/css-vars";
import type { BrandThemeView } from "@/features/branding/types";

/**
 * Server-rendered style tag — injects persisted brand tokens as CSS variables.
 */
export function BrandStyleTag({ theme }: { theme: BrandThemeView }) {
  const css = brandThemeToCssVariables(theme);
  return (
    <style
      id="store-brand-theme"
      dangerouslySetInnerHTML={{ __html: css }}
    />
  );
}
