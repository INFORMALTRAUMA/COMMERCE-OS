import { randomUUID } from "crypto";

import type {
  CreateProviderIntentInput,
  PaymentProvider,
  ProviderIntentStatus,
  ProviderPaymentIntent,
} from "@/features/payments/types";
import { AppError } from "@/lib/errors";
import { createLogger } from "@/lib/logging";

const log = createLogger("payments.mock");

type MockIntentRecord = {
  externalId: string;
  status: ProviderIntentStatus;
  amountMinor: number;
  currency: string;
};

type MockStore = Map<string, MockIntentRecord>;

function getStore(): MockStore {
  const globalKey = "__commerceOsMockPayments" as const;
  const g = globalThis as typeof globalThis & {
    [globalKey]?: MockStore;
  };
  if (!g[globalKey]) {
    g[globalKey] = new Map();
  }
  return g[globalKey];
}

function toProviderIntent(record: MockIntentRecord): ProviderPaymentIntent {
  return {
    provider: "mock",
    externalId: record.externalId,
    clientSecret: `mock_secret_${record.externalId}`,
    status: record.status,
    rawStatus: record.status,
  };
}

/**
 * In-memory mock gateway for local/dev checkout testing.
 * No real money movement — intents live in process memory.
 */
export const mockPaymentProvider: PaymentProvider = {
  id: "mock",

  async createIntent(input: CreateProviderIntentInput) {
    const externalId = `mock_pi_${randomUUID().replace(/-/g, "")}`;
    const record: MockIntentRecord = {
      externalId,
      status: "requires_payment_method",
      amountMinor: input.amountMinor,
      currency: input.currency,
    };
    getStore().set(externalId, record);
    log.info(
      { amount: input.amountMinor, currency: input.currency, externalId },
      "Created mock payment intent",
    );
    return toProviderIntent(record);
  },

  async retrieveIntent(externalId: string) {
    const record = getStore().get(externalId);
    if (!record) {
      throw new AppError("Mock payment intent not found", {
        code: "PAYMENT_INTENT_NOT_FOUND",
        statusCode: 404,
      });
    }
    return toProviderIntent(record);
  },

  async cancelIntent(externalId: string) {
    const record = getStore().get(externalId);
    if (!record) {
      throw new AppError("Mock payment intent not found", {
        code: "PAYMENT_INTENT_NOT_FOUND",
        statusCode: 404,
      });
    }
    record.status = "cancelled";
    getStore().set(externalId, record);
    return toProviderIntent(record);
  },
};

/** Mark a mock intent succeeded (simulates customer completing payment). */
export function markMockPaymentSucceeded(externalId: string): ProviderPaymentIntent {
  const record = getStore().get(externalId);
  if (!record) {
    throw new AppError("Mock payment intent not found", {
      code: "PAYMENT_INTENT_NOT_FOUND",
      statusCode: 404,
    });
  }
  if (record.status === "cancelled") {
    throw new AppError("Mock payment intent was cancelled", {
      code: "PAYMENT_INTENT_CANCELLED",
      statusCode: 400,
    });
  }
  record.status = "succeeded";
  getStore().set(externalId, record);
  log.info({ externalId }, "Mock payment marked succeeded");
  return toProviderIntent(record);
}
