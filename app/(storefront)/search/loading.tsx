/**
 * Search route loading skeleton.
 */
export default function SearchLoading() {
  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-4 py-6 md:py-10">
      <div className="space-y-3">
        <div className="h-4 w-32 animate-pulse rounded bg-surface-muted" />
        <div className="h-9 w-2/3 max-w-md animate-pulse rounded-lg bg-surface-muted" />
        <div className="h-12 w-full animate-pulse rounded-xl bg-surface-muted md:hidden" />
      </div>
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">
        {Array.from({ length: 8 }).map((_, index) => (
          <div key={index} className="space-y-3">
            <div className="aspect-[4/5] animate-pulse rounded-2xl bg-surface-muted" />
            <div className="h-4 w-3/4 animate-pulse rounded bg-surface-muted" />
            <div className="h-3 w-1/3 animate-pulse rounded bg-surface-muted" />
          </div>
        ))}
      </div>
    </div>
  );
}
