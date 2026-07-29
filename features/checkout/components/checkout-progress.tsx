import { cn } from "@/lib/utils";

const STEPS = [
  { id: 1, label: "Contact" },
  { id: 2, label: "Delivery" },
  { id: 3, label: "Shipping" },
  { id: 4, label: "Payment" },
] as const;

type CheckoutProgressProps = {
  currentStep: number;
  className?: string;
};

/** Compact checkout stepper. */
export function CheckoutProgress({
  currentStep,
  className,
}: CheckoutProgressProps) {
  const active = Math.min(4, Math.max(1, currentStep));

  return (
    <ol
      className={cn("flex items-center", className)}
      aria-label="Checkout progress"
    >
      {STEPS.map((step, index) => {
        const isCurrent = step.id === active;
        const isComplete = step.id < active;
        const isLast = index === STEPS.length - 1;

        return (
          <li
            key={step.id}
            className={cn(
              "flex min-w-0 items-center",
              isLast ? "shrink-0" : "flex-1",
            )}
            aria-current={isCurrent ? "step" : undefined}
          >
            <div className="flex shrink-0 items-center gap-1.5">
              <span
                className={cn(
                  "inline-flex size-5 items-center justify-center rounded-full text-[0.6875rem] font-medium leading-none",
                  isCurrent || isComplete
                    ? "bg-text-primary text-white"
                    : "border border-[#D4D4D4] bg-white text-[#717171]",
                )}
                data-numeric
              >
                {step.id}
              </span>
              <span
                className={cn(
                  "text-xs leading-none",
                  isCurrent
                    ? "font-semibold text-text-primary"
                    : "text-[#717171]",
                )}
              >
                {step.label}
              </span>
            </div>
            {!isLast ? (
              <span
                className="mx-2 h-px min-w-3 flex-1 bg-[#E5E5E5]"
                aria-hidden
              />
            ) : null}
          </li>
        );
      })}
    </ol>
  );
}
