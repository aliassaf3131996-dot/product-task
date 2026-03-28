import { useQuery } from "@tanstack/react-query";

import { productService } from "../services/product.service";
import type { Product } from "@/types/product.types";

/**
 * Fetch a single product by id.
 * Result is cached forever per product — product data doesn't change.
 */
export function useProductDetail(id: number) {
  return useQuery<Product, Error>({
    queryKey: ["products", "detail", id],
    queryFn: () => productService.getProductById(id),
    enabled: id > 0,
    staleTime: Infinity,
  });
}
