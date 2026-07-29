export type OrderStatus =
  | "PENDING_PAYMENT"
  | "PAID"
  | "FULFILLING"
  | "SHIPPED"
  | "COMPLETED"
  | "CANCELLED";

export type PaymentStatus =
  | "PENDING"
  | "AUTHORIZED"
  | "CAPTURED"
  | "FAILED"
  | "REFUNDED"
  | "NOT_REQUIRED";

export type InvoiceStatus = "DRAFT" | "ISSUED" | "VOID";

export type ShipmentStatus =
  | "PENDING"
  | "LABEL_CREATED"
  | "PICKED_UP"
  | "IN_TRANSIT"
  | "OUT_FOR_DELIVERY"
  | "DELIVERED"
  | "FAILED"
  | "RETURNED"
  | "CANCELLED";

export type TrackingEventSource = "ORDER" | "SHIPMENT" | "COURIER" | "SYSTEM";

export type CourierProviderId = "manual" | "delhivery" | "shiprocket";

export type OrderAddress = {
  fullName: string;
  line1: string;
  line2: string | null;
  city: string;
  state: string;
  postalCode: string;
  country: string;
};

export type OrderItemView = {
  id: string;
  productId: string;
  variantId: string;
  productName: string;
  productSlug: string;
  variantName: string;
  sku: string | null;
  quantity: number;
  unitPriceAmount: number;
  lineTotalAmount: number;
  imageUrl: string | null;
};

export type OrderView = {
  id: string;
  orderNumber: string;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  paymentProvider: string | null;
  paymentIntentId: string | null;
  currency: string;
  subtotalAmount: number;
  shippingAmount: number;
  taxAmount: number;
  discountAmount: number;
  couponCode: string | null;
  promotionId: string | null;
  promotionName: string | null;
  totalAmount: number;
  shippingMethodId: string;
  shippingMethodLabel: string;
  email: string;
  phone: string | null;
  /** True when the order was placed without a signed-in account. */
  isGuest: boolean;
  shipping: OrderAddress;
  billing: OrderAddress;
  billingSameAsShipping: boolean;
  customerNote: string | null;
  estimatedDaysMin: number | null;
  estimatedDaysMax: number | null;
  estimatedDeliveryMinAt: string | null;
  estimatedDeliveryMaxAt: string | null;
  items: OrderItemView[];
  invoiceId: string | null;
  invoiceNumber: string | null;
  allowedTransitions: OrderStatus[];
  createdAt: string;
  updatedAt: string;
};

export type OrderListItem = {
  id: string;
  orderNumber: string;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  email: string;
  currency: string;
  totalAmount: number;
  itemCount: number;
  createdAt: string;
};

export type OrderListResult = {
  items: OrderListItem[];
  page: number;
  pageSize: number;
  totalItems: number;
  totalPages: number;
};

export type InvoiceLineView = {
  id: string;
  description: string;
  sku: string | null;
  quantity: number;
  unitPriceAmount: number;
  lineTotalAmount: number;
};

export type InvoiceView = {
  id: string;
  orderId: string;
  orderNumber: string;
  invoiceNumber: string;
  status: InvoiceStatus;
  currency: string;
  subtotalAmount: number;
  shippingAmount: number;
  taxAmount: number;
  discountAmount: number;
  totalAmount: number;
  billing: OrderAddress;
  customerEmail: string;
  lines: InvoiceLineView[];
  issuedAt: string;
  createdAt: string;
};

export type CreateOrderItemInput = {
  productId: string;
  variantId: string;
  productName: string;
  productSlug: string;
  variantName: string;
  sku: string | null;
  quantity: number;
  unitPriceAmount: number;
  lineTotalAmount: number;
  imageUrl: string | null;
};

export type CreateOrderInput = {
  storeId: string;
  userId: string | null;
  email: string;
  phone: string | null;
  shippingMethodId: string;
  shippingMethodLabel: string;
  shippingAmount: number;
  taxAmount: number;
  subtotalAmount: number;
  discountAmount?: number;
  couponCode?: string | null;
  promotionId?: string | null;
  promotionName?: string | null;
  totalAmount: number;
  currency: string;
  shipping: OrderAddress;
  billingSameAsShipping: boolean;
  billing: OrderAddress;
  customerNote: string | null;
  estimatedDaysMin?: number | null;
  estimatedDaysMax?: number | null;
  items: CreateOrderItemInput[];
};

export type TrackingEventView = {
  id: string;
  code: string;
  title: string;
  description: string | null;
  source: TrackingEventSource;
  occurredAt: string;
  isCurrent: boolean;
};

export type ShipmentView = {
  id: string;
  provider: CourierProviderId | string;
  carrier: string | null;
  trackingNumber: string | null;
  trackingUrl: string | null;
  status: ShipmentStatus;
  estimatedDeliveryMinAt: string | null;
  estimatedDeliveryMaxAt: string | null;
  shippedAt: string | null;
  deliveredAt: string | null;
  lastSyncedAt: string | null;
};

export type OrderTrackingView = {
  orderId: string;
  orderNumber: string;
  orderStatus: OrderStatus;
  paymentStatus: PaymentStatus;
  shippingMethodLabel: string;
  estimatedDeliveryMinAt: string | null;
  estimatedDeliveryMaxAt: string | null;
  estimatedDaysMin: number | null;
  estimatedDaysMax: number | null;
  deliveryEstimateLabel: string | null;
  shipment: ShipmentView | null;
  timeline: TrackingEventView[];
  shippingCity: string;
  shippingState: string;
  shippingCountry: string;
  placedAt: string;
};

/**
 * Courier adapter contract — no order business rules inside providers.
 * Future carriers implement the same surface.
 */
export type CourierTrackingSnapshot = {
  status: ShipmentStatus;
  trackingUrl: string | null;
  events: Array<{
    code: string;
    title: string;
    description?: string | null;
    occurredAt: Date;
  }>;
  estimatedDeliveryMinAt?: Date | null;
  estimatedDeliveryMaxAt?: Date | null;
  deliveredAt?: Date | null;
};

export type RegisterShipmentInput = {
  trackingNumber: string;
  carrier?: string | null;
  trackingUrl?: string | null;
  externalShipmentId?: string | null;
};

export interface CourierProvider {
  readonly id: CourierProviderId;
  buildTrackingUrl(trackingNumber: string): string | null;
  /**
   * Optional live sync — manual provider returns null (admin-entered only).
   * Real couriers fetch AWB status here later.
   */
  fetchTracking(
    trackingNumber: string,
  ): Promise<CourierTrackingSnapshot | null>;
  /**
   * Optional create-at-carrier — manual no-ops; Delhivery/Shiprocket later.
   */
  registerShipment?(
    input: RegisterShipmentInput & {
      orderNumber: string;
      destinationPostalCode: string;
    },
  ): Promise<{
    externalShipmentId: string | null;
    trackingNumber: string;
    trackingUrl: string | null;
  }>;
}
