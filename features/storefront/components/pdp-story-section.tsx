import Image from "next/image";

import { pdpConfig } from "@/config/pdp.config";

type PdpStorySectionProps = {
  productName: string;
  description: string | null;
  imageUrl: string | null;
  imageAlt?: string | null;
  className?: string;
};

/**
 * Story band — equal columns on the shared PDP grid.
 */
export function PdpStorySection({
  productName,
  description,
  imageUrl,
  imageAlt,
  className,
}: PdpStorySectionProps) {
  const body = description?.trim() || pdpConfig.story.fallbackBody;
  const headline = pdpConfig.story.fallbackHeadline;
  const eyebrow = pdpConfig.story.eyebrow;

  return (
    <section
      aria-labelledby="pdp-story-heading"
      className={[
        "grid items-stretch gap-5 border-t border-rule pt-8 md:grid-cols-2 md:gap-7 md:pt-8",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      <div className="flex flex-col justify-center gap-4 md:gap-5">
        <div className="flex flex-col gap-2">
          <p className="text-[0.75rem] font-medium tracking-[0.12em] text-text-secondary uppercase md:text-[0.8125rem]">
            {eyebrow}
          </p>
          <h2
            id="pdp-story-heading"
            className="font-display text-[1.5rem] font-semibold tracking-[-0.03em] text-balance text-text-primary md:text-[1.75rem]"
          >
            {headline}
          </h2>
          <p className="max-w-lg text-[0.9375rem] leading-relaxed text-pretty text-text-secondary md:text-[1rem]">
            {body}
          </p>
        </div>

        <ul className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 md:gap-3">
          {pdpConfig.story.highlights.map((item) => {
            const Icon = item.icon;
            return (
              <li key={item.id} className="flex items-center gap-2.5">
                <Icon
                  className="size-4 shrink-0 text-text-primary"
                  strokeWidth={1.25}
                  aria-hidden
                />
                <span className="text-[0.9375rem] text-text-primary md:text-[1rem]">
                  {item.label}
                </span>
              </li>
            );
          })}
        </ul>
      </div>

      <div className="relative min-h-[14rem] overflow-hidden rounded-xl bg-surface-muted md:min-h-full md:rounded-none">
        {imageUrl ? (
          <Image
            src={imageUrl}
            alt={imageAlt ?? productName}
            fill
            sizes="(min-width: 768px) 45vw, 92vw"
            className="object-cover"
            unoptimized={imageUrl.startsWith("/uploads/")}
          />
        ) : (
          <div className="absolute inset-0 flex items-end p-4">
            <span className="text-[0.8125rem] tracking-[0.08em] text-text-secondary uppercase">
              {productName}
            </span>
          </div>
        )}
      </div>
    </section>
  );
}
