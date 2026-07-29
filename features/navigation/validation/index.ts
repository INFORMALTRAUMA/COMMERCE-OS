import { z } from "zod";

import type { NavigationPlacement } from "@/features/navigation/types";
import { ValidationError } from "@/lib/errors";

export const navigationPlacementSchema = z.enum([
  "HEADER",
  "FOOTER",
  "MOBILE",
]);

export const createNavItemSchema = z.object({
  placement: navigationPlacementSchema,
  label: z.string().trim().min(1).max(60).default("New link"),
  href: z.string().trim().min(1).max(300).default("/"),
  parentId: z.string().cuid().nullable().optional(),
  visible: z.boolean().default(true),
  openInNewTab: z.boolean().default(false),
  iconKey: z.string().trim().max(40).nullable().optional(),
});

export const updateNavItemSchema = z.object({
  label: z.string().trim().min(1).max(60).optional(),
  href: z.string().trim().min(1).max(300).optional(),
  parentId: z.string().cuid().nullable().optional(),
  visible: z.boolean().optional(),
  openInNewTab: z.boolean().optional(),
  iconKey: z.string().trim().max(40).nullable().optional(),
});

export const reorderNavItemsSchema = z.object({
  placement: navigationPlacementSchema,
  orderedIds: z.array(z.string().cuid()).min(1),
  /** When set, reorder siblings under this parent; null = top-level. */
  parentId: z.string().cuid().nullable().optional(),
});

export const navItemIdSchema = z.string().cuid("Invalid navigation item id");

export const publishNavSchema = z.object({
  placement: navigationPlacementSchema,
});

function parseOrThrow<T>(schema: z.ZodType<T>, input: unknown): T {
  const result = schema.safeParse(input);
  if (!result.success) {
    throw new ValidationError(
      result.error.issues[0]?.message ?? "Invalid navigation data",
    );
  }
  return result.data;
}

export function parseCreateNavItem(input: unknown) {
  const data = parseOrThrow(createNavItemSchema, input);
  return {
    ...data,
    parentId: data.parentId ?? null,
    iconKey: data.iconKey ?? null,
  };
}

export function parseUpdateNavItem(input: unknown) {
  const data = parseOrThrow(updateNavItemSchema, input);
  return {
    ...data,
    parentId: data.parentId === undefined ? undefined : data.parentId,
    iconKey: data.iconKey === undefined ? undefined : data.iconKey,
  };
}

export function parseReorderNavItems(input: unknown) {
  return parseOrThrow(reorderNavItemsSchema, input);
}

export function parseNavItemId(input: unknown) {
  return navItemIdSchema.parse(input);
}

export function parsePublishNav(input: unknown) {
  return parseOrThrow(publishNavSchema, input);
}

export function parsePlacement(input: unknown): NavigationPlacement {
  return navigationPlacementSchema.parse(input);
}
