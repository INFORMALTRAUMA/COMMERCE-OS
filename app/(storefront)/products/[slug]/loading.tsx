/**
 * Product detail loading — compact full-chrome PDP shell.
 */
export default function ProductDetailLoading() {
  return (
    <div className="flex w-full flex-1 flex-col">
      <div className="mx-auto w-full max-w-(--content-max) px-(--content-pad) pt-2 md:pt-2.5">
        <div className="h-3 w-52 animate-pulse bg-surface-muted" />

        <div className="mt-3 grid gap-4 md:grid-cols-[16rem_minmax(0,1fr)] md:gap-6 lg:grid-cols-[18rem_minmax(0,1fr)]">
          <div className="flex gap-1.5">
            <div className="hidden w-9 shrink-0 flex-col gap-1 md:flex">
              <div className="aspect-square animate-pulse bg-surface-muted" />
              <div className="aspect-square animate-pulse bg-surface-muted" />
              <div className="aspect-square animate-pulse bg-surface-muted" />
            </div>
            <div className="aspect-square min-w-0 flex-1 animate-pulse bg-surface-muted" />
          </div>
          <div className="max-w-lg space-y-2">
            <div className="h-3 w-20 animate-pulse bg-surface-muted" />
            <div className="h-5 w-3/4 animate-pulse bg-surface-muted" />
            <div className="h-4 w-1/3 animate-pulse bg-surface-muted" />
            <div className="h-9 w-full max-w-xs animate-pulse bg-surface-muted" />
          </div>
        </div>
      </div>
    </div>
  );
}
