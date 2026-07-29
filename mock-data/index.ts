/**
 * Commerce OS mock data — Kiln & Cotton vertical
 *
 * Same architecture. Different data.
 * Swap `constants.ts` + domain files for another industry without touching app code.
 */

export { DEMO_VERSION, DEMO_BRAND, IMAGE, unsplash } from "./constants";
export type * from "./types";

export { storeProfile } from "./store";
export { categories } from "./categories";
export { products } from "./products";
export { warehouse, inventoryOverrides, buildInventorySeeds } from "./inventory";
export { customers } from "./customers";
export { orders } from "./orders";
export { promotions } from "./promotions";
export { homepageSections } from "./homepage";
export { banners } from "./banners";
export { spotlights } from "./spotlights";
export { navigation, headerNavigation, footerNavigation, mobileNavigation } from "./navigation";
export { notifications } from "./notifications";
export { storeSettings, brandTheme } from "./settings";
export { reviews } from "./reviews";
export { analyticsSnapshot } from "./analytics";
export { mediaCatalog } from "./media";

export {
  emptyCatalog,
  emptyHomepageMessage,
  emptyOrdersMessage,
  emptyInventoryMessage,
  errorScenarios,
  buildHighVolumeProducts,
  highVolumeProducts,
} from "./scenarios";
