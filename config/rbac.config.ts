import type { StoreRole } from "@/generated/prisma/client";

import { PERMISSIONS, type Permission } from "@/config/constants";

/**
 * RBAC configuration — capability matrix & permission groups.
 * Permissions are assigned by capability, not by page (Architecture).
 */

export type PermissionGroupId =
  | "catalog"
  | "media"
  | "inventory"
  | "orders"
  | "marketing"
  | "analytics"
  | "settings"
  | "customers"
  | "team";

export type PermissionGroup = {
  id: PermissionGroupId;
  label: string;
  description: string;
  permissions: Permission[];
};

export type RoleDefinition = {
  role: StoreRole;
  label: string;
  description: string;
  /** Staff roles can open /admin; CUSTOMER cannot. */
  isStaff: boolean;
};

/** Capability groups for admin UI — not page paths. */
export const PERMISSION_GROUPS: PermissionGroup[] = [
  {
    id: "catalog",
    label: "Catalog",
    description: "Products and categories",
    permissions: [
      PERMISSIONS.PRODUCT_VIEW,
      PERMISSIONS.PRODUCT_CREATE,
      PERMISSIONS.PRODUCT_EDIT,
      PERMISSIONS.PRODUCT_DELETE,
      PERMISSIONS.CATEGORY_VIEW,
      PERMISSIONS.CATEGORY_CREATE,
      PERMISSIONS.CATEGORY_EDIT,
      PERMISSIONS.CATEGORY_DELETE,
    ],
  },
  {
    id: "media",
    label: "Media",
    description: "Store assets and product images",
    permissions: [
      PERMISSIONS.MEDIA_VIEW,
      PERMISSIONS.MEDIA_UPLOAD,
      PERMISSIONS.MEDIA_EDIT,
      PERMISSIONS.MEDIA_DELETE,
    ],
  },
  {
    id: "inventory",
    label: "Inventory",
    description: "Stock levels and adjustments",
    permissions: [
      PERMISSIONS.INVENTORY_VIEW,
      PERMISSIONS.INVENTORY_UPDATE,
      PERMISSIONS.INVENTORY_ADJUST,
    ],
  },
  {
    id: "orders",
    label: "Orders",
    description: "Order lifecycle and fulfillment",
    permissions: [PERMISSIONS.ORDER_VIEW, PERMISSIONS.ORDER_UPDATE],
  },
  {
    id: "marketing",
    label: "Marketing",
    description: "Homepage, banners, navigation, promotions",
    permissions: [
      PERMISSIONS.MARKETING_VIEW,
      PERMISSIONS.MARKETING_EDIT,
      PERMISSIONS.COUPON_VIEW,
      PERMISSIONS.COUPON_EDIT,
    ],
  },
  {
    id: "analytics",
    label: "Analytics",
    description: "Business dashboard and reports",
    permissions: [PERMISSIONS.ANALYTICS_VIEW],
  },
  {
    id: "settings",
    label: "Settings",
    description: "Store settings and branding",
    permissions: [PERMISSIONS.SETTINGS_VIEW, PERMISSIONS.SETTINGS_EDIT],
  },
  {
    id: "customers",
    label: "Customers",
    description: "Customer directory (when available)",
    permissions: [PERMISSIONS.CUSTOMER_VIEW],
  },
  {
    id: "team",
    label: "Team",
    description: "Roles and member assignment",
    permissions: [PERMISSIONS.TEAM_VIEW, PERMISSIONS.TEAM_MANAGE],
  },
];

export const ROLE_DEFINITIONS: RoleDefinition[] = [
  {
    role: "OWNER",
    label: "Owner",
    description: "Full control of the store, including team roles",
    isStaff: true,
  },
  {
    role: "MANAGER",
    label: "Manager",
    description: "Day-to-day operations across catalog, orders, and marketing",
    isStaff: true,
  },
  {
    role: "MARKETING",
    label: "Marketing",
    description: "Homepage, banners, navigation, and promotions",
    isStaff: true,
  },
  {
    role: "INVENTORY",
    label: "Inventory",
    description: "Stock levels, adjustments, and catalog visibility",
    isStaff: true,
  },
  {
    role: "CUSTOMER_SUPPORT",
    label: "Customer support",
    description: "Orders and customer assistance",
    isStaff: true,
  },
  {
    role: "STAFF",
    label: "Staff",
    description: "Read-focused access for store operations",
    isStaff: true,
  },
  {
    role: "CUSTOMER",
    label: "Customer",
    description: "Storefront shopper — no admin access",
    isStaff: false,
  },
];

const ALL_PERMISSIONS = Object.values(PERMISSIONS);

const VIEW_CATALOG: Permission[] = [
  PERMISSIONS.PRODUCT_VIEW,
  PERMISSIONS.CATEGORY_VIEW,
];

/**
 * Role → capability matrix (single source of truth).
 * Feature modules must call `assertPermission` — never duplicate allowlists.
 */
export const ROLE_PERMISSIONS: Record<StoreRole, readonly Permission[]> = {
  OWNER: ALL_PERMISSIONS,
  MANAGER: ALL_PERMISSIONS.filter(
    (permission) => permission !== PERMISSIONS.TEAM_MANAGE,
  ),
  MARKETING: [
    ...VIEW_CATALOG,
    PERMISSIONS.MEDIA_VIEW,
    PERMISSIONS.MEDIA_UPLOAD,
    PERMISSIONS.MEDIA_EDIT,
    PERMISSIONS.MEDIA_DELETE,
    PERMISSIONS.MARKETING_VIEW,
    PERMISSIONS.MARKETING_EDIT,
    PERMISSIONS.COUPON_VIEW,
    PERMISSIONS.COUPON_EDIT,
    PERMISSIONS.SETTINGS_VIEW,
  ],
  INVENTORY: [
    ...VIEW_CATALOG,
    PERMISSIONS.MEDIA_VIEW,
    PERMISSIONS.INVENTORY_VIEW,
    PERMISSIONS.INVENTORY_UPDATE,
    PERMISSIONS.INVENTORY_ADJUST,
    PERMISSIONS.ORDER_VIEW,
  ],
  CUSTOMER_SUPPORT: [
    ...VIEW_CATALOG,
    PERMISSIONS.ORDER_VIEW,
    PERMISSIONS.ORDER_UPDATE,
    PERMISSIONS.CUSTOMER_VIEW,
    PERMISSIONS.MEDIA_VIEW,
    PERMISSIONS.INVENTORY_VIEW,
  ],
  STAFF: [
    ...VIEW_CATALOG,
    PERMISSIONS.MEDIA_VIEW,
    PERMISSIONS.INVENTORY_VIEW,
    PERMISSIONS.ORDER_VIEW,
  ],
  CUSTOMER: [],
};

/** Assignable staff roles (excludes CUSTOMER for team UI defaults). */
export const ASSIGNABLE_ROLES: StoreRole[] = ROLE_DEFINITIONS.filter(
  (definition) => definition.role !== "CUSTOMER",
).map((definition) => definition.role);

/**
 * Admin routes → required capability (not page-name permissions).
 * Longest matching prefix wins.
 */
export const ADMIN_ROUTE_CAPABILITIES: {
  prefix: string;
  permission: Permission;
}[] = [
  { prefix: "/admin/roles", permission: PERMISSIONS.TEAM_VIEW },
  { prefix: "/admin/settings", permission: PERMISSIONS.SETTINGS_VIEW },
  { prefix: "/admin/analytics", permission: PERMISSIONS.ANALYTICS_VIEW },
  { prefix: "/admin/promotions", permission: PERMISSIONS.COUPON_VIEW },
  { prefix: "/admin/navigation", permission: PERMISSIONS.MARKETING_VIEW },
  { prefix: "/admin/marketing", permission: PERMISSIONS.MARKETING_VIEW },
  { prefix: "/admin/orders", permission: PERMISSIONS.ORDER_VIEW },
  { prefix: "/admin/inventory", permission: PERMISSIONS.INVENTORY_VIEW },
  { prefix: "/admin/categories", permission: PERMISSIONS.CATEGORY_VIEW },
  { prefix: "/admin/products", permission: PERMISSIONS.PRODUCT_VIEW },
  { prefix: "/admin/customers", permission: PERMISSIONS.CUSTOMER_VIEW },
];

/** Nav item id → capability required to show the link. */
export const ADMIN_NAV_CAPABILITIES: Record<string, Permission | "staff"> = {
  store: "staff",
  products: PERMISSIONS.PRODUCT_VIEW,
  categories: PERMISSIONS.CATEGORY_VIEW,
  inventory: PERMISSIONS.INVENTORY_VIEW,
  orders: PERMISSIONS.ORDER_VIEW,
  marketing: PERMISSIONS.MARKETING_VIEW,
  banners: PERMISSIONS.MARKETING_VIEW,
  spotlight: PERMISSIONS.MARKETING_VIEW,
  promotions: PERMISSIONS.COUPON_VIEW,
  navigation: PERMISSIONS.MARKETING_VIEW,
  branding: PERMISSIONS.SETTINGS_VIEW,
  analytics: PERMISSIONS.ANALYTICS_VIEW,
  notifications: "staff",
  settings: PERMISSIONS.SETTINGS_VIEW,
  roles: PERMISSIONS.TEAM_VIEW,
};
