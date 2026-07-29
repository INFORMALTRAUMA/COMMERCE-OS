import { z } from "zod";

import {
  buttonStylePresets,
  fontFamilyPresets,
} from "@/config/branding.defaults";
import { ValidationError } from "@/lib/errors";

const hexColor = z
  .string()
  .trim()
  .regex(/^#([0-9A-Fa-f]{6})$/, "Use a 6-digit hex colour like #2563EB");

const optionalUrl = z.preprocess(
  (value) => (value === "" || value === null || value === undefined ? null : value),
  z.string().trim().url().nullable().optional(),
);

const optionalText = z.preprocess(
  (value) => (value === "" || value === null || value === undefined ? null : value),
  z.string().trim().max(160).nullable().optional(),
);

export const updateBrandThemeSchema = z.object({
  displayName: optionalText,
  tagline: z.preprocess(
    (value) => (value === "" || value === null || value === undefined ? null : value),
    z.string().trim().max(200).nullable().optional(),
  ),
  primary: hexColor.optional(),
  primaryHover: hexColor.optional(),
  background: hexColor.optional(),
  surface: hexColor.optional(),
  surfaceMuted: hexColor.optional(),
  textPrimary: hexColor.optional(),
  textSecondary: hexColor.optional(),
  border: hexColor.optional(),
  primaryForeground: hexColor.optional(),
  fontFamily: z
    .enum(
      Object.keys(fontFamilyPresets) as [
        keyof typeof fontFamilyPresets,
        ...Array<keyof typeof fontFamilyPresets>,
      ],
    )
    .optional(),
  radiusRem: z.number().min(0).max(999).optional(),
  buttonRadiusRem: z.number().min(0).max(999).optional(),
  buttonStyle: z
    .enum(
      Object.keys(buttonStylePresets) as [
        keyof typeof buttonStylePresets,
        ...Array<keyof typeof buttonStylePresets>,
      ],
    )
    .optional(),
  logoUrl: optionalUrl,
  faviconUrl: optionalUrl,
  metaTitle: optionalText,
  metaDescription: z.preprocess(
    (value) => (value === "" || value === null || value === undefined ? null : value),
    z.string().trim().max(320).nullable().optional(),
  ),
});

function parseOrThrow<T>(schema: z.ZodType<T>, input: unknown): T {
  const result = schema.safeParse(input);
  if (!result.success) {
    throw new ValidationError(
      result.error.issues[0]?.message ?? "Invalid branding data",
    );
  }
  return result.data;
}

export function parseUpdateBrandTheme(input: unknown) {
  return parseOrThrow(updateBrandThemeSchema, input);
}
