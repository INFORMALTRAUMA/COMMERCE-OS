import { TrackOrderForm } from "@/features/orders/components";
import { appConfig } from "@/config/app.config";

/**
 * Public order tracking — order number + checkout email.
 */
export default function TrackOrderPage() {
  return (
    <div className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-6 px-4 py-10 md:py-12">
      <header className="space-y-2">
        <p className="text-caption font-medium tracking-wide text-text-secondary uppercase">
          {appConfig.name}
        </p>
        <h1 className="text-page-title font-semibold text-text-primary">
          Track your order
        </h1>
        <p className="text-body text-text-secondary">
          Enter your order number and the email used at checkout to see status,
          shipment updates, and delivery estimates.
        </p>
      </header>

      <TrackOrderForm />
    </div>
  );
}
