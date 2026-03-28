import { useQuery } from "@tanstack/react-query";

import { productService } from "../services/product.service";
import type { ProductCategory } from "@/types/product.types";

/**
 * Fetch all product categories.
 * Cached indefinitely — categories rarely change.
 */
export function useCategories() {
  return useQuery<ProductCategory[], Error>({
    queryKey: ["products", "categories"],
    queryFn: productService.getCategories,
    staleTime: Infinity,
  });
}
