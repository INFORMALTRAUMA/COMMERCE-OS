import {
  brandingDefaults,
  buttonStylePresets,
  fontFamilyPresets,
  type ButtonStylePreset,
  type FontFamilyPreset,
} from "@/config/branding.defaults";
import type { BrandThemeView } from "@/features/branding/types";

function softPrimaryTint(hex: string): string {
  return `color-mix(in srgb, ${hex} 16%, white)`;
}

/**
 * Map a brand theme to CSS custom properties for `:root` injection.
 * Components continue to use tokens — never raw brand hex.
 */
export function brandThemeToCssVariables(theme: BrandThemeView): string {
  const font = fontFamilyPresets[theme.fontFamily] ?? fontFamilyPresets.ui;
  const radius =
    theme.radiusRem >= 999 ? "999px" : `${theme.radiusRem}rem`;
  const buttonRadius =
    theme.buttonRadiusRem >= 999
      ? "999px"
      : `${theme.buttonRadiusRem}rem`;

  const softBg = softPrimaryTint(theme.primary);
  const buttonVars =
    theme.buttonStyle === "soft"
      ? [
          `--btn-bg: ${softBg}`,
          `--btn-fg: ${theme.primary}`,
          `--btn-hover-bg: color-mix(in srgb, ${theme.primary} 24%, white)`,
        ]
      : theme.buttonStyle === "outline"
        ? [
            `--btn-bg: transparent`,
            `--btn-fg: ${theme.primary}`,
            `--btn-border: ${theme.primary}`,
            `--btn-hover-bg: ${softBg}`,
          ]
        : [
            `--btn-bg: ${theme.primary}`,
            `--btn-fg: ${theme.primaryForeground}`,
            `--btn-hover-bg: ${theme.primaryHover}`,
            `--btn-border: transparent`,
          ];

  const lines = [
    `--primary: ${theme.primary}`,
    `--primary-hover: ${theme.primaryHover}`,
    `--background: ${theme.background}`,
    `--surface: ${theme.surface}`,
    `--surface-muted: ${theme.surfaceMuted}`,
    `--text-primary: ${theme.textPrimary}`,
    `--text-secondary: ${theme.textSecondary}`,
    `--border: ${theme.border}`,
    `--rule: ${theme.border}`,
    `--primary-foreground: ${theme.primaryForeground}`,
    `--foreground: ${theme.textPrimary}`,
    `--card: ${theme.surface}`,
    `--card-foreground: ${theme.textPrimary}`,
    `--popover: ${theme.surface}`,
    `--popover-foreground: ${theme.textPrimary}`,
    `--secondary: ${theme.surfaceMuted}`,
    `--secondary-foreground: ${theme.textPrimary}`,
    `--muted: ${theme.surfaceMuted}`,
    `--muted-foreground: ${theme.textSecondary}`,
    `--accent: ${theme.surfaceMuted}`,
    `--accent-foreground: ${theme.textPrimary}`,
    `--input: ${theme.border}`,
    `--ring: ${theme.primary}`,
    `--radius: ${radius}`,
    `--radius-button: ${buttonRadius}`,
    // Merchant choice lands on the display face only. Controls, prices, and
    // body copy keep the loaded UI face so a font pick cannot break a form.
    `--font-display: ${font.stack}`,
    `--sidebar: ${theme.surface}`,
    `--sidebar-foreground: ${theme.textPrimary}`,
    `--sidebar-primary: ${theme.primary}`,
    `--sidebar-primary-foreground: ${theme.primaryForeground}`,
    `--sidebar-accent: ${theme.surfaceMuted}`,
    `--sidebar-accent-foreground: ${theme.textPrimary}`,
    `--sidebar-border: ${theme.border}`,
    `--sidebar-ring: ${theme.primary}`,
    ...buttonVars,
  ];

  return `:root { ${lines.join("; ")}; }`;
}

export function resolveFontFamily(
  value: string | null | undefined,
): FontFamilyPreset {
  if (value && value in fontFamilyPresets) {
    return value as FontFamilyPreset;
  }
  return brandingDefaults.fontFamily;
}

export function resolveButtonStyle(
  value: string | null | undefined,
): ButtonStylePreset {
  const normalized = value?.toLowerCase();
  if (normalized && normalized in buttonStylePresets) {
    return normalized as ButtonStylePreset;
  }
  if (value === "SOLID") return "solid";
  if (value === "SOFT") return "soft";
  if (value === "OUTLINE") return "outline";
  return brandingDefaults.buttonStyle;
}
