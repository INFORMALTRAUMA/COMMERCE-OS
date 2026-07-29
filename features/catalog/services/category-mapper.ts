import type {
  Category,
  CategoryListItem,
  CategoryTreeNode,
} from "@/features/catalog/types";
import { buildCategoryTree } from "@/features/catalog/lib/category-helpers";
import type { CategoryWithCounts } from "@/features/catalog/repositories/category.repository";

export function toCategory(record: CategoryWithCounts): Category {
  return {
    id: record.id,
    storeId: record.storeId,
    parentId: record.parentId,
    name: record.name,
    slug: record.slug,
    description: record.description,
    isActive: record.isActive,
    sortOrder: record.sortOrder,
    imageUrl: record.imageUrl,
    imageStorageKey: record.imageStorageKey,
    imageAlt: record.imageAlt,
    deletedAt: record.deletedAt,
    createdAt: record.createdAt,
    updatedAt: record.updatedAt,
    productCount: record._count.products,
    childrenCount: record._count.children,
  };
}

export function toCategoryListItem(
  record: CategoryWithCounts,
): CategoryListItem {
  return {
    id: record.id,
    parentId: record.parentId,
    name: record.name,
    slug: record.slug,
    isActive: record.isActive,
    sortOrder: record.sortOrder,
    imageUrl: record.imageUrl,
    productCount: record._count.products,
    childrenCount: record._count.children,
    updatedAt: record.updatedAt,
  };
}

export function toCategoryTree(
  records: CategoryWithCounts[],
): CategoryTreeNode[] {
  const items = records.map(toCategoryListItem);
  return buildCategoryTree(items) as CategoryTreeNode[];
}
