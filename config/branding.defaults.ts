/**
 * Platform branding defaults — single source for fallback tokens.
 * Components must consume CSS variables, never these hex values directly.
 */
export const brandingDefaults = {
  displayName: null as string | null,
  tagline: null as string | null,
  primary: "#1c1917",
  primaryHover: "#38332f",
  background: "#fbfaf8",
  surface: "#ffffff",
  surfaceMuted: "#f2f0ed",
  textPrimary: "#1c1917",
  textSecondary: "#57534e",
  border: "#e7e3de",
  primaryForeground: "#fbfaf8",
  radiusRem: 0.5,
  buttonRadiusRem: 0.5,
  buttonStyle: "solid" as const,
  fontFamily: "ui" as const,
  logoUrl: null as string | null,
  faviconUrl: null as string | null,
  metaTitle: null as string | null,
  metaDescription: null as string | null,
} as const;

/**
 * Display faces the merchant may choose for headlines and department names.
 * Controls, prices, and body copy always use the loaded UI face, so a font
 * choice can never break a form or shrink a touch target.
 */
export const fontFamilyPresets = {
  ui: {
    label: "Store default",
    stack: "var(--font-sans), ui-sans-serif, system-ui, sans-serif",
  },
  inter: {
    label: "Inter",
    stack: '"Inter", var(--font-sans), ui-sans-serif, sans-serif',
  },
  sourceSans: {
    label: "Source Sans 3",
    stack: '"Source Sans 3", var(--font-sans), ui-sans-serif, sans-serif',
  },
  dmSans: {
    label: "DM Sans",
    stack: '"DM Sans", var(--font-sans), ui-sans-serif, sans-serif',
  },
  system: {
    label: "System UI",
    stack: "system-ui, -apple-system, BlinkMacSystemFont, sans-serif",
  },
} as const;

export type FontFamilyPreset = keyof typeof fontFamilyPresets;

/**
 * Curated palettes replace nine raw hex inputs. Every palette is built so that
 * text passes AA on its own surfaces — an owner picks a mood, not a colour, and
 * cannot construct an unreadable store.
 *
 * `ink` is the default: a near-black action reads premium in any vertical.
 * `expressive` presets promote the accent to the primary action for merchants
 * who want colour to lead.
 */
export const palettePresets = {
  ink: {
    label: "Ink",
    description: "Near-black actions on warm paper. Works for any product.",
    expressive: false,
    primary: "#1c1917",
    primaryHover: "#38332f",
    primaryForeground: "#fbfaf8",
    background: "#fbfaf8",
    surface: "#ffffff",
    surfaceMuted: "#f2f0ed",
    textPrimary: "#1c1917",
    textSecondary: "#57534e",
    border: "#e7e3de",
  },
  slate: {
    label: "Slate",
    description: "Cool neutral. Suits electronics and cosmetics.",
    expressive: false,
    primary: "#18202b",
    primaryHover: "#2b3644",
    primaryForeground: "#f8fafc",
    background: "#f8fafc",
    surface: "#ffffff",
    surfaceMuted: "#eef1f5",
    textPrimary: "#18202b",
    textSecondary: "#4d5866",
    border: "#dee3ea",
  },
  forest: {
    label: "Forest",
    description: "Expressive green. Suits grocery, wellness and plants.",
    expressive: true,
    primary: "#1d4d3b",
    primaryHover: "#163d2e",
    primaryForeground: "#f7faf8",
    background: "#f9faf8",
    surface: "#ffffff",
    surfaceMuted: "#eef2ee",
    textPrimary: "#17211c",
    textSecondary: "#4d5a53",
    border: "#dfe6e0",
  },
  claret: {
    label: "Claret",
    description: "Expressive deep red. Suits fashion and gifting.",
    expressive: true,
    primary: "#7a1f2b",
    primaryHover: "#631822",
    primaryForeground: "#fdf8f8",
    background: "#fcf9f9",
    surface: "#ffffff",
    surfaceMuted: "#f4eeee",
    textPrimary: "#231718",
    textSecondary: "#5c4a4c",
    border: "#e8dcdd",
  },
} as const;

export type PalettePreset = keyof typeof palettePresets;

export const buttonStylePresets = {
  solid: {
    label: "Solid",
    description: "Filled primary buttons",
  },
  soft: {
    label: "Soft",
    description: "Tinted primary with softer contrast",
  },
  outline: {
    label: "Outline",
    description: "Bordered primary emphasis",
  },
} as const;

export type ButtonStylePreset = keyof typeof buttonStylePresets;

export const radiusPresets = [
  { label: "Sharp", value: 0.25 },
  { label: "Soft", value: 0.5 },
  { label: "Rounded", value: 0.75 },
  { label: "Pill", value: 999 },
] as const;
