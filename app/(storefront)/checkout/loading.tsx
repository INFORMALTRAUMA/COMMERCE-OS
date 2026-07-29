/**
 * Checkout loading skeleton.
 */
export default function CheckoutLoading() {
  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-6 md:py-10">
      <div className="h-9 w-40 animate-pulse rounded-lg bg-surface-muted" />
      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_22rem]">
        <div className="space-y-4">
          <div className="h-40 animate-pulse rounded-2xl bg-surface-muted" />
          <div className="h-56 animate-pulse rounded-2xl bg-surface-muted" />
        </div>
        <div className="h-72 animate-pulse rounded-2xl bg-surface-muted" />
      </div>
    </div>
  );
}
