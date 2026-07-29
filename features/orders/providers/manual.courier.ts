import type {
  CourierProvider,
  CourierTrackingSnapshot,
  RegisterShipmentInput,
} from "@/features/orders/types";

/**
 * Manual courier adapter — admin enters tracking numbers.
 * Future providers (Delhivery, Shiprocket) implement the same interface.
 */
export const manualCourierProvider: CourierProvider = {
  id: "manual",

  buildTrackingUrl() {
    return null;
  },

  async fetchTracking(): Promise<CourierTrackingSnapshot | null> {
    return null;
  },

  async registerShipment(
    input: RegisterShipmentInput & {
      orderNumber: string;
      destinationPostalCode: string;
    },
  ) {
    return {
      externalShipmentId: null,
      trackingNumber: input.trackingNumber,
      trackingUrl: input.trackingUrl ?? null,
    };
  },
};
