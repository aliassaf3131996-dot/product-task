import { useInfiniteList } from "@/hooks/useInfiniteList";
import { productService } from "../services/product.service";
import type { Product, ProductsResponse } from "@/types/product.types";

const PAGE_SIZE = 20;

function getNextPage(last: ProductsResponse): number | undefined {
  const fetched = last.skip + last.products.length;
  return fetched < last.total ? fetched : undefined;
}

function selectProducts(page: ProductsResponse): Product[] {
  return page.products;
}

/**
 * Infinite-scroll product list.
 * Returns a flat array of products across all loaded pages.
 */
export function useProducts() {
  return useInfiniteList<ProductsResponse, Product>({
    queryKey: ["products", "all"],
    queryFn: (skip) => productService.getProducts(skip),
    select: selectProducts,
    getNextPageParam: getNextPage,
    initialPageParam: 0,
  });
}

export { PAGE_SIZE };
