/**
 * Global constants — UPPER_SNAKE_CASE per Code Standards.
 * No business rules. Prefer configuration for behaviour.
 */

export const HTTP_STATUS = {
  OK: 200,
  CREATED: 201,
  NO_CONTENT: 204,
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  CONFLICT: 409,
  UNPROCESSABLE_ENTITY: 422,
  INTERNAL_SERVER_ERROR: 500,
} as const;

export const ROLES = {
  OWNER: "owner",
  MANAGER: "manager",
  MARKETING: "marketing",
  INVENTORY: "inventory",
  CUSTOMER_SUPPORT: "customer_support",
  STAFF: "staff",
  CUSTOMER: "customer",
} as const;

export type Role = (typeof ROLES)[keyof typeof ROLES];

export const PERMISSIONS = {
  PRODUCT_CREATE: "Product.Create",
  PRODUCT_VIEW: "Product.View",
  PRODUCT_EDIT: "Product.Edit",
  PRODUCT_DELETE: "Product.Delete",
  CATEGORY_CREATE: "Category.Create",
  CATEGORY_VIEW: "Category.View",
  CATEGORY_EDIT: "Category.Edit",
  CATEGORY_DELETE: "Category.Delete",
  MEDIA_UPLOAD: "Media.Upload",
  MEDIA_VIEW: "Media.View",
  MEDIA_EDIT: "Media.Edit",
  MEDIA_DELETE: "Media.Delete",
  INVENTORY_VIEW: "Inventory.View",
  INVENTORY_UPDATE: "Inventory.Update",
  INVENTORY_ADJUST: "Inventory.Adjust",
  ORDER_VIEW: "Order.View",
  ORDER_UPDATE: "Order.Update",
  ANALYTICS_VIEW: "Analytics.View",
  MARKETING_VIEW: "Marketing.View",
  MARKETING_EDIT: "Marketing.Edit",
  COUPON_VIEW: "Coupon.View",
  COUPON_EDIT: "Coupon.Edit",
  SETTINGS_VIEW: "Settings.View",
  SETTINGS_EDIT: "Settings.Edit",
  CUSTOMER_VIEW: "Customer.View",
  /** View team members and role definitions */
  TEAM_VIEW: "Team.View",
  /** Assign store roles to members */
  TEAM_MANAGE: "Team.Manage",
} as const;

export type Permission = (typeof PERMISSIONS)[keyof typeof PERMISSIONS];

export const PAGINATION = {
  DEFAULT_PAGE: 1,
  DEFAULT_PAGE_SIZE: 20,
  MAX_PAGE_SIZE: 100,
} as const;

export const TOUCH_TARGET_MIN_PX = 44;
