import { pdpConfig } from "@/config/pdp.config";

/**
 * Full-width FAQ — no centered void, no tall accordion padding.
 */
export function PdpFaqSection() {
  return (
    <section
      aria-labelledby="pdp-faq-heading"
      className="border-t border-rule pt-5 md:pt-6"
    >
      <h2
        id="pdp-faq-heading"
        className="mb-2.5 text-[0.625rem] font-medium tracking-[0.1em] text-text-secondary uppercase"
      >
        Questions
      </h2>
      <div className="divide-y divide-rule border-t border-b border-rule">
        {pdpConfig.faq.map((item) => (
          <details key={item.question} className="group">
            <summary className="flex min-h-9 cursor-pointer list-none items-center justify-between gap-4 py-2 text-caption font-medium text-text-primary focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none [&::-webkit-details-marker]:hidden">
              {item.question}
              <span
                className="text-small text-text-secondary transition-transform duration-(--dur-tap) ease-brand group-open:rotate-180"
                aria-hidden
              >
                ⌄
              </span>
            </summary>
            <p className="max-w-3xl pb-2.5 text-[0.6875rem] leading-snug text-text-secondary">
              {item.answer}
            </p>
          </details>
        ))}
      </div>
    </section>
  );
}
