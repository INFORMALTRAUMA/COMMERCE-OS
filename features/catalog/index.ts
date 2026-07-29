/**
 * Catalog feature — Products + Categories ownership.
 */
export const featureName = "catalog" as const;

export {
  listProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
  addProductImage,
  removeProductImage,
  listCategories,
  listCategoryTree,
  getCategoryById,
  createCategory,
  updateCategory,
  deleteCategory,
  reorderCategories,
  setCategoryImage,
  removeCategoryImage,
  setProductCategories,
  listPublicProducts,
  getPublicProductBySlug,
  getPublicProductDetail,
  listPublicCategories,
  listPublicCategoryTree,
  getPublicCategoryBySlug,
} from "./services";

export {
  createProductAction,
  updateProductAction,
  deleteProductAction,
  uploadProductImageAction,
  removeProductImageAction,
  createCategoryAction,
  updateCategoryAction,
  deleteCategoryAction,
  reorderCategoriesAction,
  uploadCategoryImageAction,
  removeCategoryImageAction,
} from "./api";

export type {
  Product,
  ProductListItem,
  ProductImage,
  ProductVariant,
  ProductStatus,
  Category,
  CategoryListItem,
  CategoryTreeNode,
  PublicProductDetail,
  ProductBreadcrumb,
  ProductSpecification,
} from "./types";
