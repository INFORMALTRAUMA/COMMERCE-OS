type CollectionHeroProps = {
  title: string;
  description?: string;
  totalItems: number;
};

/**
 * Premium collection hero — calm intro before the catalogue.
 */
export function CollectionHero({
  title,
  description,
  totalItems,
}: CollectionHeroProps) {
  const copy =
    description?.trim() ||
    "A considered edit of pieces for everyday rituals — quietly made, carefully chosen.";

  return (
    <section
      aria-labelledby="collection-hero-title"
      className="border-b border-rule"
    >
      <div className="mx-auto flex min-h-[11.25rem] w-full max-w-(--content-max) flex-col justify-end gap-3 px-6 pt-10 pb-8 md:min-h-[13rem] md:pt-12 md:pb-9 xl:min-h-[14rem] xl:px-8">
        <p className="text-[0.625rem] font-medium tracking-[0.14em] text-text-secondary uppercase">
          Collection
        </p>
        <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
          <div className="max-w-xl space-y-2">
            <h1
              id="collection-hero-title"
              className="text-[clamp(1.75rem,3.5vw,2.75rem)] font-semibold tracking-[-0.035em] text-text-primary"
            >
              {title}
            </h1>
            <p className="max-w-md text-[0.9375rem] leading-relaxed text-text-secondary">
              {copy}
            </p>
          </div>
          <p
            className="text-[0.75rem] tracking-wide text-text-secondary tabular-nums"
            data-numeric
          >
            {totalItems.toLocaleString("en-IN")}{" "}
            {totalItems === 1 ? "piece" : "pieces"}
          </p>
        </div>
      </div>
    </section>
  );
}
