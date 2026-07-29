/**
 * Catalog domain types — never expose Prisma models to the UI.
 */

export type ProductStatus = "DRAFT" | "ACTIVE" | "ARCHIVED";

export type ProductImage = {
  id: string;
  mediaAssetId?: string;
  url: string;
  storageKey: string;
  alt: string | null;
  sortOrder: number;
  isPrimary: boolean;
};

export type ProductVariant = {
  id: string;
  name: string;
  sku: string | null;
  priceAmount: number;
  compareAtAmount: number | null;
  isDefault: boolean;
};

export type Product = {
  id: string;
  storeId: string;
  name: string;
  slug: string;
  description: string | null;
  status: ProductStatus;
  createdAt: Date;
  updatedAt: Date;
  variants: ProductVariant[];
  images: ProductImage[];
  categoryIds: string[];
};

export type ProductListItem = {
  id: string;
  name: string;
  slug: string;
  status: ProductStatus;
  priceAmount: number;
  /** List / MRP price when higher than `priceAmount`. */
  compareAtAmount: number | null;
  /** Default sellable variant — enables Quick Add on discovery surfaces. */
  defaultVariantId: string | null;
  primaryImageUrl: string | null;
  /** Optional hover swap on catalogue cards. */
  secondaryImageUrl?: string | null;
  updatedAt: Date;
};

export type CreateProductInput = {
  name: string;
  slug?: string;
  description?: string | null;
  status?: ProductStatus;
  priceAmount: number;
  compareAtAmount?: number | null;
  sku?: string | null;
};

export type UpdateProductInput = {
  name?: string;
  slug?: string;
  description?: string | null;
  status?: ProductStatus;
  priceAmount?: number;
  compareAtAmount?: number | null;
  sku?: string | null;
};

export type ListProductsInput = {
  storeId: string;
  query?: string;
  status?: ProductStatus;
  page?: number;
  pageSize?: number;
};

export type Category = {
  id: string;
  storeId: string;
  parentId: string | null;
  name: string;
  slug: string;
  description: string | null;
  isActive: boolean;
  sortOrder: number;
  imageUrl: string | null;
  imageStorageKey: string | null;
  imageAlt: string | null;
  deletedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
  productCount: number;
  childrenCount: number;
};

export type CategoryListItem = {
  id: string;
  parentId: string | null;
  name: string;
  slug: string;
  isActive: boolean;
  sortOrder: number;
  imageUrl: string | null;
  productCount: number;
  childrenCount: number;
  updatedAt: Date;
};

export type ProductSpecification = {
  label: string;
  value: string;
};

export type ProductBreadcrumb = {
  id: string;
  name: string;
  slug: string;
};

export type PublicProductDetail = {
  product: Product;
  breadcrumbs: ProductBreadcrumb[];
  related: ProductListItem[];
  specifications: ProductSpecification[];
};

export type CategoryTreeNode = CategoryListItem & {
  children: CategoryTreeNode[];
};

export type CreateCategoryInput = {
  name: string;
  slug?: string;
  description?: string | null;
  parentId?: string | null;
  isActive?: boolean;
  sortOrder?: number;
};

export type UpdateCategoryInput = {
  name?: string;
  slug?: string;
  description?: string | null;
  parentId?: string | null;
  isActive?: boolean;
  sortOrder?: number;
};
