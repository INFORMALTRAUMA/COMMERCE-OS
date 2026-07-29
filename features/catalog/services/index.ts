export {
  listProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
  addProductImage,
  removeProductImage,
} from "./product.service";
export { assertProductPermission } from "./product-permissions";
export {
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
} from "./category.service";
export { assertCategoryPermission } from "./category-permissions";
export {
  listPublicProducts,
  getPublicProductBySlug,
  getPublicProductDetail,
  listPublicCategories,
  listPublicCategoryTree,
  getPublicCategoryBySlug,
  getPublicProductsByIds,
  getPublicCategoriesByIds,
} from "./storefront-catalog.service";
