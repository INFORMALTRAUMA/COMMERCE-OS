export type PaymentProviderId = "stripe" | "razorpay" | "mock";

/** Normalized intent status — providers map their raw statuses here. */
export type ProviderIntentStatus =
  | "requires_payment_method"
  | "requires_action"
  | "processing"
  | "succeeded"
  | "failed"
  | "cancelled";

/**
 * Provider-agnostic create payload.
 * No order/business rules — only what the gateway needs.
 */
export type CreateProviderIntentInput = {
  amountMinor: number;
  currency: string;
  metadata: Record<string, string>;
  idempotencyKey: string;
  customerEmail?: string;
  description?: string;
};

export type ProviderPaymentIntent = {
  provider: PaymentProviderId;
  externalId: string;
  clientSecret: string | null;
  status: ProviderIntentStatus;
  rawStatus: string;
};

/**
 * Replaceable payment gateway adapter.
 * Implementations must NOT contain order/cart/inventory business rules.
 */
export interface PaymentProvider {
  readonly id: PaymentProviderId;
  createIntent(
    input: CreateProviderIntentInput,
  ): Promise<ProviderPaymentIntent>;
  retrieveIntent(externalId: string): Promise<ProviderPaymentIntent>;
  cancelIntent(externalId: string): Promise<ProviderPaymentIntent>;
}

export type PaymentSessionView = {
  orderId: string;
  orderNumber: string;
  amount: number;
  currency: string;
  provider: PaymentProviderId;
  paymentIntentId: string;
  clientSecret: string | null;
  publishableKey: string | null;
  status: ProviderIntentStatus;
  canRetry: boolean;
};

export type PaymentResultView = {
  orderId: string;
  orderNumber: string;
  paymentStatus: string;
  orderStatus: string;
  provider: PaymentProviderId | null;
  paymentIntentId: string | null;
};
