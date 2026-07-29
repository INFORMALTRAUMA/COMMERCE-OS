import { OrderTrackingSkeleton } from "@/features/orders/components";

export default function AccountOrderTrackingLoading() {
  return (
    <div className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-6 px-4 py-10 md:py-12">
      <div className="h-8 w-40 animate-pulse rounded bg-surface-muted" />
      <OrderTrackingSkeleton />
    </div>
  );
}
