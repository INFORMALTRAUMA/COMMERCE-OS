import type {
  BannerSeed,
  CategorySeed,
  CustomerSeed,
  NotificationSeed,
  OrderSeed,
  ProductSeed,
  PromotionSeed,
} from "../types";

/** Empty fixtures for empty-state UI development */
export const emptyCatalog = {
  categories: [] as CategorySeed[],
  products: [] as ProductSeed[],
  customers: [] as CustomerSeed[],
  orders: [] as OrderSeed[],
  promotions: [] as PromotionSeed[],
  banners: [] as BannerSeed[],
  notifications: [] as NotificationSeed[],
};

export const emptyHomepageMessage = {
  title: "Your homepage is empty",
  body: "Add a hero and featured products to go live.",
  ctaLabel: "Open homepage builder",
  ctaHref: "/admin/homepage",
} as const;

export const emptyOrdersMessage = {
  title: "No orders yet",
  body: "When customers check out, they’ll show up here with payment and fulfilment status.",
  ctaLabel: "View products",
  ctaHref: "/admin/products",
} as const;

export const emptyInventoryMessage = {
  title: "No inventory tracked",
  body: "Create a warehouse and stock variants to enable low-stock alerts.",
} as const;
