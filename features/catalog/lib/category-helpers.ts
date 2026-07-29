/**
 * Category slug helpers — Catalog domain.
 */
export function slugifyCategoryName(name: string): string {
  return name
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 140);
}

/** Free the original slug when soft-deleting. */
export function softDeletedSlug(slug: string, categoryId: string): string {
  const base = slug.replace(/__del__.+$/, "").slice(0, 100);
  return `${base}__del__${categoryId}`;
}

/**
 * Detect whether `candidateParentId` would create a cycle under `categoryId`.
 * `descendantIds` are all descendants of the category being moved.
 */
export function wouldCreateCategoryCycle(
  categoryId: string,
  candidateParentId: string | null,
  descendantIds: Set<string>,
): boolean {
  if (!candidateParentId) {
    return false;
  }

  if (candidateParentId === categoryId) {
    return true;
  }

  return descendantIds.has(candidateParentId);
}

/**
 * Build a nested tree from a flat list ordered by sortOrder.
 */
export function buildCategoryTree<
  T extends { id: string; parentId: string | null },
>(items: T[]): Array<T & { children: Array<T & { children: unknown[] }> }> {
  type Node = T & { children: Node[] };
  const byId = new Map<string, Node>();
  const roots: Node[] = [];

  for (const item of items) {
    byId.set(item.id, { ...item, children: [] });
  }

  for (const item of items) {
    const node = byId.get(item.id)!;
    if (item.parentId && byId.has(item.parentId)) {
      byId.get(item.parentId)!.children.push(node);
    } else {
      roots.push(node);
    }
  }

  return roots;
}
