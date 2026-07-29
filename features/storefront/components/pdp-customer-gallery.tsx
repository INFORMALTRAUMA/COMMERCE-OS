import Image from "next/image";

type GalleryShot = {
  id: string;
  url: string;
  alt: string;
};

type PdpCustomerGalleryProps = {
  shots: GalleryShot[];
};

/**
 * Dense social proof strip — lived-in, not a gallery wall.
 */
export function PdpCustomerGallery({ shots }: PdpCustomerGalleryProps) {
  if (shots.length === 0) return null;

  const display = shots.slice(0, 8);

  return (
    <section
      aria-labelledby="pdp-gallery-heading"
      className="border-t border-rule pt-4 md:pt-5"
    >
      <h2
        id="pdp-gallery-heading"
        className="mb-2.5 text-[0.625rem] font-medium tracking-[0.1em] text-text-secondary uppercase"
      >
        In the wild
      </h2>
      <ul className="grid grid-cols-4 gap-1 sm:grid-cols-6 md:grid-cols-8 md:gap-1.5">
        {display.map((shot) => (
          <li
            key={shot.id}
            className="relative aspect-square overflow-hidden bg-surface-muted"
          >
            <Image
              src={shot.url}
              alt={shot.alt}
              fill
              sizes="(min-width: 768px) 11vw, 25vw"
              className="object-cover"
              unoptimized={shot.url.startsWith("/uploads/")}
            />
          </li>
        ))}
      </ul>
    </section>
  );
}
