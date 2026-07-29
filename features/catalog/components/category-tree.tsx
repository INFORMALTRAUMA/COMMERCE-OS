"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { ChevronDown, ChevronUp } from "lucide-react";
import { toast } from "sonner";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { reorderCategoriesAction } from "@/features/catalog/api/category-actions";
import type { CategoryTreeNode } from "@/features/catalog/types";

type CategoryTreeProps = {
  tree: CategoryTreeNode[];
};

function flattenTree(
  nodes: CategoryTreeNode[],
  depth = 0,
): Array<CategoryTreeNode & { depth: number }> {
  const rows: Array<CategoryTreeNode & { depth: number }> = [];
  for (const node of nodes) {
    rows.push({ ...node, depth });
    rows.push(...flattenTree(node.children, depth + 1));
  }
  return rows;
}

function siblingsOf(
  tree: CategoryTreeNode[],
  nodeId: string,
): { parentId: string | null; siblings: CategoryTreeNode[] } | null {
  const walk = (
    nodes: CategoryTreeNode[],
    parentId: string | null,
  ): { parentId: string | null; siblings: CategoryTreeNode[] } | null => {
    if (nodes.some((node) => node.id === nodeId)) {
      return { parentId, siblings: nodes };
    }
    for (const node of nodes) {
      const found = walk(node.children, node.id);
      if (found) return found;
    }
    return null;
  };

  return walk(tree, null);
}

export function CategoryTree({ tree }: CategoryTreeProps) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const rows = flattenTree(tree);

  function move(nodeId: string, direction: -1 | 1) {
    const group = siblingsOf(tree, nodeId);
    if (!group) return;

    const index = group.siblings.findIndex((node) => node.id === nodeId);
    const target = index + direction;
    if (index < 0 || target < 0 || target >= group.siblings.length) {
      return;
    }

    const orderedIds = group.siblings.map((node) => node.id);
    const [moved] = orderedIds.splice(index, 1);
    if (!moved) return;
    orderedIds.splice(target, 0, moved);

    startTransition(async () => {
      const result = await reorderCategoriesAction({
        parentId: group.parentId,
        orderedIds,
      });
      if (!result.success) {
        toast.error(result.error);
        return;
      }
      toast.success("Order updated");
      router.refresh();
    });
  }

  if (rows.length === 0) {
    return (
      <div className="border-t border-rule py-8 text-center">
        <p className="text-body text-text-secondary">No categories yet.</p>
        <Button asChild className="mt-4">
          <Link href="/admin/categories/new">Add category</Link>
        </Button>
      </div>
    );
  }

  return (
    <>
      <ul className="border-b border-rule md:hidden">
        {rows.map((item) => (
          <li
            key={item.id}
            className="border-t border-rule py-4"
            style={{ marginLeft: item.depth * 12 }}
          >
            <div className="flex gap-3">
              <div className="relative size-14 shrink-0 overflow-hidden bg-surface-muted">
                {item.imageUrl ? (
                  <Image
                    src={item.imageUrl}
                    alt={item.name}
                    fill
                    className="object-cover"
                    sizes="56px"
                    unoptimized={item.imageUrl.startsWith("/uploads/")}
                  />
                ) : null}
              </div>
              <div className="min-w-0 flex-1 space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <Link
                    href={`/admin/categories/${item.id}`}
                    className="truncate font-medium text-text-primary"
                  >
                    {item.name}
                  </Link>
                  <Badge variant={item.isActive ? "success" : "secondary"}>
                    {item.isActive ? "Active" : "Inactive"}
                  </Badge>
                </div>
                <p className="text-caption text-text-secondary">
                  {item.productCount} products · {item.childrenCount} children
                </p>
                <div className="flex gap-2">
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    disabled={pending}
                    onClick={() => move(item.id, -1)}
                    aria-label={`Move ${item.name} up`}
                  >
                    <ChevronUp className="size-4" />
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    disabled={pending}
                    onClick={() => move(item.id, 1)}
                    aria-label={`Move ${item.name} down`}
                  >
                    <ChevronDown className="size-4" />
                  </Button>
                </div>
              </div>
            </div>
          </li>
        ))}
      </ul>

      <div className="hidden overflow-x-auto border border-rule md:block">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Category</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Products</TableHead>
              <TableHead className="text-right">Order</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((item) => (
              <TableRow key={item.id}>
                <TableCell>
                  <div
                    className="flex items-center gap-3"
                    style={{ paddingLeft: item.depth * 20 }}
                  >
                    <div className="relative size-10 overflow-hidden rounded-lg bg-surface-muted">
                      {item.imageUrl ? (
                        <Image
                          src={item.imageUrl}
                          alt={item.name}
                          fill
                          className="object-cover"
                          sizes="40px"
                          unoptimized={item.imageUrl.startsWith("/uploads/")}
                        />
                      ) : null}
                    </div>
                    <div>
                      <p className="font-medium text-text-primary">
                        {item.name}
                      </p>
                      <p className="text-caption text-text-secondary">
                        {item.slug}
                      </p>
                    </div>
                  </div>
                </TableCell>
                <TableCell>
                  <Badge variant={item.isActive ? "success" : "secondary"}>
                    {item.isActive ? "Active" : "Inactive"}
                  </Badge>
                </TableCell>
                <TableCell>{item.productCount}</TableCell>
                <TableCell className="text-right">
                  <div className="inline-flex gap-1">
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      disabled={pending}
                      onClick={() => move(item.id, -1)}
                      aria-label={`Move ${item.name} up`}
                    >
                      <ChevronUp className="size-4" />
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      disabled={pending}
                      onClick={() => move(item.id, 1)}
                      aria-label={`Move ${item.name} down`}
                    >
                      <ChevronDown className="size-4" />
                    </Button>
                  </div>
                </TableCell>
                <TableCell className="text-right">
                  <Button asChild variant="outline" size="sm">
                    <Link href={`/admin/categories/${item.id}`}>Edit</Link>
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </>
  );
}
