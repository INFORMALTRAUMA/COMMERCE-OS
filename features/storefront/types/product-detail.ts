import type {
  ProductImage,
  ProductSpecification,
  ProductVariant,
} from "@/features/catalog/types";
import type { PublicVariantAvailability } from "@/features/inventory";

export type ProductDetailData = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  images: ProductImage[];
  variants: ProductVariant[];
  specifications: ProductSpecification[];
  initialAvailability: Record<string, PublicVariantAvailability>;
};
