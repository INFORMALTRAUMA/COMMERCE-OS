export default function AdminHomeLoading() {
  return (
    <main className="flex flex-1 flex-col gap-6 px-4 py-8 md:px-8">
      <div className="space-y-2">
        <div className="h-4 w-24 animate-pulse rounded bg-surface-muted" />
        <div className="h-8 w-72 max-w-full animate-pulse rounded bg-surface-muted" />
        <div className="h-4 w-96 max-w-full animate-pulse rounded bg-surface-muted" />
      </div>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <div
            key={index}
            className="h-28 animate-pulse rounded-2xl bg-surface-muted"
          />
        ))}
      </div>
      <div className="grid gap-6 xl:grid-cols-2">
        <div className="h-64 animate-pulse rounded-2xl bg-surface-muted" />
        <div className="h-64 animate-pulse rounded-2xl bg-surface-muted" />
      </div>
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="h-56 animate-pulse rounded-2xl bg-surface-muted" />
        <div className="h-56 animate-pulse rounded-2xl bg-surface-muted" />
        <div className="h-56 animate-pulse rounded-2xl bg-surface-muted" />
      </div>
    </main>
  );
}
