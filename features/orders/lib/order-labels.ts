import type { OrderStatus, PaymentStatus } from "@/features/orders/types";

export function orderStatusLabel(status: OrderStatus): string {
  switch (status) {
    case "PENDING_PAYMENT":
      return "Awaiting payment";
    case "PAID":
      return "Paid";
    case "FULFILLING":
      return "Fulfilling";
    case "SHIPPED":
      return "Shipped";
    case "COMPLETED":
      return "Completed";
    case "CANCELLED":
      return "Cancelled";
    default:
      return status;
  }
}

export function paymentStatusLabel(status: PaymentStatus): string {
  switch (status) {
    case "PENDING":
      return "Pending";
    case "AUTHORIZED":
      return "Authorized";
    case "CAPTURED":
      return "Captured";
    case "FAILED":
      return "Failed";
    case "REFUNDED":
      return "Refunded";
    case "NOT_REQUIRED":
      return "Not required";
    default:
      return status;
  }
}

export function orderStatusBadgeVariant(
  status: OrderStatus,
): "default" | "secondary" | "success" | "warning" | "info" | "destructive" {
  switch (status) {
    case "PENDING_PAYMENT":
      return "warning";
    case "PAID":
      return "info";
    case "FULFILLING":
      return "info";
    case "SHIPPED":
      return "default";
    case "COMPLETED":
      return "success";
    case "CANCELLED":
      return "destructive";
    default:
      return "secondary";
  }
}
