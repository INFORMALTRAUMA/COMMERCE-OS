import { clsx, type ClassValue } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";

/**
 * Our type scale lives in named theme tokens (`text-body`, `text-page-title`),
 * not in Tailwind's t-shirt sizes. tailwind-merge cannot infer that, so it
 * classified every one of them as a *colour* — which put `text-page-title` and
 * `text-text-primary` in the same conflict group and silently dropped the size.
 *
 * The effect was that every heading, caption, eyebrow, and price rendered at
 * inherited size wherever `cn()` was used. Registering the scale here is what
 * makes the type system actually reach the page.
 *
 * Any new `--text-*` token added in globals.css must be listed here too.
 */
const FONT_SIZE_TOKENS = [
  "display",
  "hero",
  "page-title",
  "section-title",
  "card-title",
  "body",
  "caption",
  "small",
  "eyebrow",
] as const;

const twMerge = extendTailwindMerge({
  extend: {
    classGroups: {
      "font-size": [{ text: [...FONT_SIZE_TOKENS] }],
    },
  },
});

/**
 * Merge Tailwind class names safely.
 * Shared UI utility — no business logic.
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
