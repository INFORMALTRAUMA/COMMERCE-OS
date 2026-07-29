import {
  cancelOrder,
  createOrder,
  getAdminOrder,
  getAdminOrderTracking,
  getCustomerOrder,
  getCustomerOrderTracking,
  getOrderById,
  getOrderByNumber,
  getOrderInvoice,
  getTrackingForOrder,
  listAdminOrders,
  listCustomerOrders,
  lookupPublicOrderTracking,
  shipOrder,
  syncShipmentTracking,
  updateOrderPayment,
  updateOrderStatus,
} from "./services";

export type { UpdateOrderPaymentInput } from "./services";

export type {
  OrderView,
  OrderItemView,
  OrderListItem,
  OrderListResult,
  OrderAddress,
  OrderStatus,
  PaymentStatus,
  InvoiceView,
  InvoiceLineView,
  InvoiceStatus,
  CreateOrderInput,
  CreateOrderItemInput,
  OrderTrackingView,
  ShipmentView,
  TrackingEventView,
  ShipmentStatus,
  CourierProvider,
  CourierProviderId,
} from "./types";

export {
  createOrder,
  getOrderById,
  getOrderByNumber,
  updateOrderPayment,
  listAdminOrders,
  listCustomerOrders,
  getAdminOrder,
  getCustomerOrder,
  updateOrderStatus,
  cancelOrder,
  getOrderInvoice,
  shipOrder,
  syncShipmentTracking,
  getTrackingForOrder,
  getCustomerOrderTracking,
  getAdminOrderTracking,
  lookupPublicOrderTracking,
};

/**
 * Feature: orders
 * Owns order persistence, lifecycle, invoices, tracking, and status transitions.
 */
export const featureName = "orders" as const;
