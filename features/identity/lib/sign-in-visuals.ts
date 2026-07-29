import { unsplash } from "@/mock-data/constants";

/**
 * Premium lifestyle photography for the sign-in assistant plane.
 * Presentation only — no auth coupling.
 */
export const ASSISTANT_HEROES = {
  lifestyle: unsplash("photo-1616486338812-3dadae4b4ace", 1600),
  cart: unsplash("photo-1555041469-a586c61ea9bc", 1400),
  wishlist: unsplash("photo-1522771739844-6a9f6d5f14af", 1400),
  orders: unsplash("photo-1540932239986-30128078f3c5", 1400),
  arrivals: unsplash("photo-1556912173-46c336c7fd55", 1400),
  productFallback: unsplash("photo-1578749556568-bc2c40e68b61", 1400),
} as const;

export type CarouselSlideId = "shopping" | "wishlist" | "orders" | "arrivals";

export type CarouselSlide = {
  id: CarouselSlideId;
  image: string;
  title: string;
  subtitle: string;
  icon: "bag" | "heart" | "package" | "sparkles";
};

export const GENERAL_CAROUSEL: readonly CarouselSlide[] = [
  {
    id: "shopping",
    image: ASSISTANT_HEROES.cart,
    title: "Continue your shopping",
    subtitle: "Your journey is right where you left it.",
    icon: "bag",
  },
  {
    id: "wishlist",
    image: ASSISTANT_HEROES.wishlist,
    title: "Your wishlist is waiting",
    subtitle: "Favourites stay ready across devices.",
    icon: "heart",
  },
  {
    id: "orders",
    image: ASSISTANT_HEROES.orders,
    title: "Track your latest orders",
    subtitle: "Status and delivery in one place.",
    icon: "package",
  },
  {
    id: "arrivals",
    image: ASSISTANT_HEROES.arrivals,
    title: "Discover new arrivals",
    subtitle: "Fresh pieces, quietly curated.",
    icon: "sparkles",
  },
] as const;

export const CAROUSEL_INTERVAL_MS = 5500;
