/**
 * Payment preparation returned from checkout place.
 * Real intents are created by `features/payments` when the shopper pays.
 */
export type PaymentPreparation = {
  mode: "deferred" | "provider";
  provider: "stripe" | "razorpay" | null;
  paymentIntentId: string | null;
  clientSecret: string | null;
  amount: number;
  currency: string;
  orderId: string;
  orderNumber: string;
  message: string;
  nextAction: "await_payment" | "await_payment_integration";
};

export function preparePaymentForOrder(input: {
  orderId: string;
  orderNumber: string;
  amount: number;
  currency: string;
  message: string;
}): PaymentPreparation {
  return {
    mode: "deferred",
    provider: null,
    paymentIntentId: null,
    clientSecret: null,
    amount: input.amount,
    currency: input.currency,
    orderId: input.orderId,
    orderNumber: input.orderNumber,
    message: input.message,
    nextAction: "await_payment",
  };
}
