import { featureFlags } from "@/config/feature-flags";
import { shippingConfig } from "@/config/shipping.config";
import { delhiveryCourierProvider } from "@/features/orders/providers/delhivery.courier";
import { manualCourierProvider } from "@/features/orders/providers/manual.courier";
import type { CourierProvider, CourierProviderId } from "@/features/orders/types";
import { AppError } from "@/lib/errors";
import { createLogger } from "@/lib/logging";

const log = createLogger("orders.courier.resolve");

/**
 * Resolve active courier adapter — replaceable without changing Orders rules.
 */
export function resolveCourierProvider(
  preferred?: CourierProviderId | string | null,
): CourierProvider {
  if (!featureFlags.orderTracking) {
    throw new AppError("Order tracking is disabled", {
      code: "ORDER_TRACKING_DISABLED",
      statusCode: 503,
    });
  }

  const id = (preferred ??
    shippingConfig.defaultProvider) as CourierProviderId;

  if (id === "delhivery") {
    log.info("Using Delhivery courier provider (placeholder)");
    return delhiveryCourierProvider;
  }

  if (id === "shiprocket") {
    throw new AppError(
      "Shiprocket courier is not implemented yet. Use manual or delhivery placeholder.",
      { code: "COURIER_PROVIDER_UNAVAILABLE", statusCode: 503 },
    );
  }

  log.info("Using manual courier provider");
  return manualCourierProvider;
}
