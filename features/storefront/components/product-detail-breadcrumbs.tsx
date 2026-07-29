import Link from "next/link";
import { Fragment } from "react";

import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import type { ProductBreadcrumb } from "@/features/catalog/types";

type ProductDetailBreadcrumbsProps = {
  productName: string;
  breadcrumbs: ProductBreadcrumb[];
};

/**
 * Category trail for PDP — Home › Products › Category › Product.
 */
export function ProductDetailBreadcrumbs({
  productName,
  breadcrumbs,
}: ProductDetailBreadcrumbsProps) {
  return (
    <Breadcrumb>
      <BreadcrumbList className="gap-1 text-small text-text-secondary">
        <BreadcrumbItem>
          <BreadcrumbLink asChild>
            <Link href="/">Home</Link>
          </BreadcrumbLink>
        </BreadcrumbItem>
        <BreadcrumbSeparator className="[&>svg]:size-3" />
        <BreadcrumbItem>
          <BreadcrumbLink asChild>
            <Link href="/products">Products</Link>
          </BreadcrumbLink>
        </BreadcrumbItem>
        {breadcrumbs.map((crumb) => (
          <Fragment key={crumb.id}>
            <BreadcrumbSeparator className="[&>svg]:size-3" />
            <BreadcrumbItem>
              <BreadcrumbLink asChild>
                <Link href={`/categories/${crumb.slug}`}>{crumb.name}</Link>
              </BreadcrumbLink>
            </BreadcrumbItem>
          </Fragment>
        ))}
        <BreadcrumbSeparator className="[&>svg]:size-3" />
        <BreadcrumbItem>
          <BreadcrumbPage className="line-clamp-1 text-small text-text-primary">
            {productName}
          </BreadcrumbPage>
        </BreadcrumbItem>
      </BreadcrumbList>
    </Breadcrumb>
  );
}
