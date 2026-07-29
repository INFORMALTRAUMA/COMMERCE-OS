export default function AdminOrdersLoading() {
  return (
    <main className="flex flex-1 flex-col gap-6 px-4 py-8 md:px-8">
      <div className="h-8 w-40 animate-pulse rounded bg-surface-muted" />
      <div className="h-24 animate-pulse rounded-2xl bg-surface-muted" />
      <div className="h-64 animate-pulse rounded-2xl bg-surface-muted" />
    </main>
  );
}
