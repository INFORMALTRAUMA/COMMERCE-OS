/**
 * Products listing loading UI.
 */
export default function ProductsLoading() {
  return (
    <div className="mx-auto w-full max-w-6xl space-y-8 px-4 py-8">
      <div className="h-9 w-40 animate-pulse rounded-lg bg-surface-muted" />
      <div className="h-40 animate-pulse rounded-2xl bg-surface-muted" />
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
        {Array.from({ length: 8 }).map((_, index) => (
          <div key={index} className="space-y-3">
            <div className="aspect-[4/5] animate-pulse rounded-2xl bg-surface-muted" />
            <div className="h-4 w-3/4 animate-pulse rounded bg-surface-muted" />
          </div>
        ))}
      </div>
    </div>
  );
}
