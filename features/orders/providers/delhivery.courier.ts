import type {
  CourierProvider,
  CourierTrackingSnapshot,
} from "@/features/orders/types";
import { AppError } from "@/lib/errors";
import { createLogger } from "@/lib/logging";

const log = createLogger("orders.courier.delhivery");

function notImplemented(): never {
  log.warn("Delhivery courier called but not implemented");
  throw new AppError(
    "Delhivery courier is not configured yet. Use the manual provider.",
    { code: "COURIER_PROVIDER_UNAVAILABLE", statusCode: 503 },
  );
}

/**
 * Delhivery placeholder — same CourierProvider surface as manual.
 */
export const delhiveryCourierProvider: CourierProvider = {
  id: "delhivery",

  buildTrackingUrl(trackingNumber: string) {
    return `https://www.delhivery.com/track/package/${encodeURIComponent(trackingNumber)}`;
  },

  async fetchTracking(): Promise<CourierTrackingSnapshot | null> {
    notImplemented();
  },

  async registerShipment() {
    notImplemented();
  },
};
