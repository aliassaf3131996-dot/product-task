import { dummyjsonClient } from "@/services/dummyjson-client";
import type {
  Product,
  ProductCategory,
  ProductsResponse,
} from "@/types/product.types";

const LIMIT = 20;

export const productService = {
  /**
   * Paginated list of all products.
   * @param skip  Number of products to skip (page offset)
   */
  getProducts: async (skip: number): Promise<ProductsResponse> => {
    const response = await dummyjsonClient.get<ProductsResponse>("/products", {
      params: { limit: LIMIT, skip },
    });
    return response.data;
  },

  /**
   * Full-text search across products.
   */
  searchProducts: async (q: string, skip: number): Promise<ProductsResponse> => {
    const response = await dummyjsonClient.get<ProductsResponse>(
      "/products/search",
      { params: { q, limit: LIMIT, skip } },
    );
    return response.data;
  },

  /**
   * Products filtered by category slug.
   */
  getProductsByCategory: async (
    categorySlug: string,
    skip: number,
  ): Promise<ProductsResponse> => {
    const response = await dummyjsonClient.get<ProductsResponse>(
      `/products/category/${encodeURIComponent(categorySlug)}`,
      { params: { limit: LIMIT, skip } },
    );
    return response.data;
  },

  /**
   * Single product by id.
   */
  getProductById: async (id: number): Promise<Product> => {
    const response = await dummyjsonClient.get<Product>(`/products/${id}`);
    return response.data;
  },

  /**
   * All product categories.
   */
  getCategories: async (): Promise<ProductCategory[]> => {
    const response =
      await dummyjsonClient.get<ProductCategory[]>("/products/categories");
    return response.data;
  },
};
