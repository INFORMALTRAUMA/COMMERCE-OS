import Link from "next/link";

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
import type { InventoryListItem } from "@/features/inventory/types";

type InventoryListProps = {
  items: InventoryListItem[];
};

export function InventoryList({ items }: InventoryListProps) {
  if (items.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-border bg-surface p-8 text-center">
        <p className="text-body text-text-secondary">
          No inventory rows yet. Create a product to start tracking stock.
        </p>
        <Button asChild className="mt-4">
          <Link href="/admin/products/new">Add product</Link>
        </Button>
      </div>
    );
  }

  return (
    <>
      <ul className="grid gap-4 md:hidden">
        {items.map((item) => (
          <li
            key={item.id}
            className="rounded-2xl border border-border bg-surface p-4 shadow-sm"
          >
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0 space-y-1">
                <Link
                  href={`/admin/inventory/${item.id}`}
                  className="block truncate font-medium text-text-primary"
                >
                  {item.productName}
                </Link>
                <p className="text-caption text-text-secondary">
                  {item.sku ?? "No SKU"} · {item.warehouseName}
                </p>
              </div>
              {item.isLowStock ? (
                <Badge variant="warning">Low</Badge>
              ) : (
                <Badge variant="success">OK</Badge>
              )}
            </div>
            <dl className="mt-3 grid grid-cols-3 gap-2 text-center">
              <div>
                <dt className="text-caption text-text-secondary">On hand</dt>
                <dd className="font-medium text-text-primary">{item.onHand}</dd>
              </div>
              <div>
                <dt className="text-caption text-text-secondary">Reserved</dt>
                <dd className="font-medium text-text-primary">{item.reserved}</dd>
              </div>
              <div>
                <dt className="text-caption text-text-secondary">Available</dt>
                <dd className="font-medium text-text-primary">
                  {item.available}
                </dd>
              </div>
            </dl>
          </li>
        ))}
      </ul>

      <div className="hidden overflow-hidden rounded-2xl border border-border bg-surface shadow-sm md:block">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Product</TableHead>
              <TableHead>SKU</TableHead>
              <TableHead>Warehouse</TableHead>
              <TableHead className="text-right">On hand</TableHead>
              <TableHead className="text-right">Reserved</TableHead>
              <TableHead className="text-right">Available</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {items.map((item) => (
              <TableRow key={item.id}>
                <TableCell>
                  <p className="font-medium text-text-primary">
                    {item.productName}
                  </p>
                  <p className="text-caption text-text-secondary">
                    {item.variantName}
                  </p>
                </TableCell>
                <TableCell>{item.sku ?? "—"}</TableCell>
                <TableCell>{item.warehouseName}</TableCell>
                <TableCell className="text-right">{item.onHand}</TableCell>
                <TableCell className="text-right">{item.reserved}</TableCell>
                <TableCell className="text-right">{item.available}</TableCell>
                <TableCell>
                  {item.isLowStock ? (
                    <Badge variant="warning">Low stock</Badge>
                  ) : (
                    <Badge variant="success">In stock</Badge>
                  )}
                </TableCell>
                <TableCell className="text-right">
                  <Button asChild variant="outline" size="sm">
                    <Link href={`/admin/inventory/${item.id}`}>Manage</Link>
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
