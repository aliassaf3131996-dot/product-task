import { useInfiniteList } from "@/hooks/useInfiniteList";
import { productService } from "../services/product.service";
import type { Product, ProductsResponse } from "@/types/product.types";

function getNextPage(last: ProductsResponse): number | undefined {
  const fetched = last.skip + last.products.length;
  return fetched < last.total ? fetched : undefined;
}

function selectProducts(page: ProductsResponse): Product[] {
  return page.products;
}

/**
 * Infinite-scroll search with optional category filter.
 *
 * Logic:
 *  - query is non-empty   → text search via /products/search
 *  - category is selected → /products/category/:slug
 *  - both empty           → disabled (caller should use useProducts instead)
 */
export function useProductSearch(query: string, category: string) {
  const isSearching = query.trim().length > 0;
  const isFiltering = !isSearching && category !== "";
  const enabled = isSearching || isFiltering;

  const queryKey = isSearching
    ? ["products", "search", query]
    : ["products", "category", category];

  const queryFn = isSearching
    ? (skip: number) => productService.searchProducts(query.trim(), skip)
    : (skip: number) => productService.getProductsByCategory(category, skip);

  return {
    ...useInfiniteList<ProductsResponse, Product>({
      queryKey,
      queryFn,
      select: selectProducts,
      getNextPageParam: getNextPage,
      initialPageParam: 0,
      enabled,
    }),
    isSearching,
    isFiltering,
  };
}
