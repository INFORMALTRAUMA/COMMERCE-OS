/**
 * Commerce Spotlight — defaults and rotation rhythm.
 * Audience rules are evaluated at render time; nothing here hardcodes copy.
 */
export const spotlightConfig = {
  /** Soft entrance after paint. */
  entranceMs: 480,
  /** Default auto-rotate when board has no override. */
  defaultRotationMs: 7000,
  minRotationMs: 5000,
  maxRotationMs: 12000,
  /**
   * Pause-on-hover is intentionally off: hovering the strip to inspect it
   * would freeze autoplay exactly when shoppers are watching for motion.
   */
  pauseOnHover: false,
  /** localStorage key for first-visit detection. */
  visitStorageKey: "commerce-os:has-visited",
  tones: {
    muted: {
      background: "var(--surface-muted)",
      foreground: "var(--text-primary)",
      muted: "var(--text-secondary)",
    },
    paper: {
      background: "var(--background)",
      foreground: "var(--text-primary)",
      muted: "var(--text-secondary)",
    },
    ink: {
      background: "var(--text-primary)",
      foreground: "var(--background)",
      muted: "color-mix(in oklab, var(--background) 72%, transparent)",
    },
    accent: {
      background: "color-mix(in oklab, var(--info) 12%, var(--surface))",
      foreground: "var(--text-primary)",
      muted: "var(--text-secondary)",
    },
  },
  audiences: [
    { id: "EVERYONE", label: "Everyone" },
    { id: "FIRST_VISIT", label: "First visit" },
    { id: "RETURNING", label: "Returning visitors" },
    { id: "HAS_CART", label: "Has items in bag" },
    { id: "EMPTY_CART", label: "Empty bag" },
    { id: "WEEKEND", label: "Weekend" },
    { id: "WEEKDAY", label: "Weekday" },
  ],
  icons: [
    "sparkles",
    "truck",
    "gift",
    "timer",
    "star",
    "percent",
    "leaf",
    "flame",
  ],
} as const;

export type SpotlightTone = keyof typeof spotlightConfig.tones;
export type SpotlightConfig = typeof spotlightConfig;
