import { z } from "zod";

import type { AnalyticsPreset } from "@/features/analytics/types/analytics-explorer";
import { ValidationError } from "@/lib/errors";

export const analyticsPresetSchema = z.enum([
  "7d",
  "14d",
  "30d",
  "90d",
  "custom",
]);

const dateOnlySchema = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "Use YYYY-MM-DD dates");

export const analyticsRangeQuerySchema = z
  .object({
    preset: analyticsPresetSchema.default("30d"),
    from: dateOnlySchema.optional(),
    to: dateOnlySchema.optional(),
  })
  .superRefine((value, ctx) => {
    if (value.preset === "custom") {
      if (!value.from || !value.to) {
        ctx.addIssue({
          code: "custom",
          message: "Choose a start and end date for a custom range",
        });
      } else if (value.to < value.from) {
        ctx.addIssue({
          code: "custom",
          message: "End date must be on or after the start date",
        });
      }
    }
  });

function parseOrThrow<T>(schema: z.ZodType<T>, input: unknown): T {
  const result = schema.safeParse(input);
  if (!result.success) {
    throw new ValidationError(
      result.error.issues[0]?.message ?? "Invalid analytics filters",
    );
  }
  return result.data;
}

export function parseAnalyticsRangeQuery(input: unknown) {
  return parseOrThrow(analyticsRangeQuerySchema, input);
}

export function presetLabel(preset: AnalyticsPreset): string {
  switch (preset) {
    case "7d":
      return "Last 7 days";
    case "14d":
      return "Last 14 days";
    case "30d":
      return "Last 30 days";
    case "90d":
      return "Last 90 days";
    case "custom":
      return "Custom range";
    default:
      return preset;
  }
}
