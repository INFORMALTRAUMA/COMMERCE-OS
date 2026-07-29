import Image from "next/image";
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
import { appConfig } from "@/config/app.config";
import { formatMoneyMinor } from "@/features/catalog/lib/product-helpers";
import type { ProductListItem } from "@/features/catalog/types";

type ProductListProps = {
  items: ProductListItem[];
};

function statusVariant(status: ProductListItem["status"]) {
  switch (status) {
    case "ACTIVE":
      return "success" as const;
    case "ARCHIVED":
      return "secondary" as const;
    default:
      return "outline" as const;
  }
}

export function ProductList({ items }: ProductListProps) {
  if (items.length === 0) {
    return (
      <div className="border-t border-rule py-8 text-center">
        <p className="text-body text-text-secondary">No products found.</p>
        <Button asChild className="mt-4">
          <Link href="/admin/products/new">Add product</Link>
        </Button>
      </div>
    );
  }

  return (
    <>
      <ul className="border-b border-rule md:hidden">
        {items.map((item) => (
          <li
            key={item.id}
            className="border-t border-rule py-4 md:hidden"
          >
            <div className="flex gap-3">
              <div className="relative size-16 shrink-0 overflow-hidden bg-surface-muted">
                {item.primaryImageUrl ? (
                  <Image
                    src={item.primaryImageUrl}
                    alt={item.name}
                    fill
                    className="object-cover"
                    sizes="64px"
                    unoptimized={item.primaryImageUrl.startsWith("/uploads/")}
                  />
                ) : null}
              </div>
              <div className="min-w-0 flex-1 space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <Link
                    href={`/admin/products/${item.id}`}
                    className="truncate font-medium text-text-primary"
                  >
                    {item.name}
                  </Link>
                  <Badge variant={statusVariant(item.status)}>
                    {item.status}
                  </Badge>
                </div>
                <p className="text-caption text-text-secondary">
                  {formatMoneyMinor(
                    item.priceAmount,
                    appConfig.defaultCurrency,
                  )}
                </p>
              </div>
            </div>
          </li>
        ))}
      </ul>

      <div className="hidden overflow-x-auto border border-rule md:block">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Product</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Price</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {items.map((item) => (
              <TableRow key={item.id}>
                <TableCell>
                  <div className="flex items-center gap-3">
                    <div className="relative size-10 overflow-hidden rounded-lg bg-surface-muted">
                      {item.primaryImageUrl ? (
                        <Image
                          src={item.primaryImageUrl}
                          alt={item.name}
                          fill
                          className="object-cover"
                          sizes="40px"
                          unoptimized={item.primaryImageUrl.startsWith(
                            "/uploads/",
                          )}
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
                  <Badge variant={statusVariant(item.status)}>
                    {item.status}
                  </Badge>
                </TableCell>
                <TableCell>
                  {formatMoneyMinor(
                    item.priceAmount,
                    appConfig.defaultCurrency,
                  )}
                </TableCell>
                <TableCell className="text-right">
                  <Button asChild variant="outline" size="sm">
                    <Link href={`/admin/products/${item.id}`}>Edit</Link>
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
