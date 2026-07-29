import { Skeleton } from "@/components/ui/skeleton";

type ProductGridSkeletonProps = {
  count?: number;
};

/**
 * Catalogue skeleton — mirrors dense ProductGrid columns and 4:5 media.
 */
export function ProductGridSkeleton({ count = 12 }: ProductGridSkeletonProps) {
  return (
    <ul
      className="grid grid-cols-2 gap-x-2 gap-y-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 2xl:grid-cols-7 min-[1800px]:grid-cols-8"
      aria-busy="true"
      aria-label="Loading products"
    >
      {Array.from({ length: count }).map((_, index) => (
        <li key={index} className="flex flex-col gap-1">
          <Skeleton className="aspect-square w-full" />
          <Skeleton className="h-3.5 w-4/5" />
          <Skeleton className="h-3 w-1/3" />
        </li>
      ))}
    </ul>
  );
}
