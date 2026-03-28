import type { Product, ProductCategory, ProductsResponse } from "@/types/product.types";

let _id = 0;

export function resetMockIds(): void {
  _id = 0;
}

function nextId(): number {
  return ++_id;
}

function pickRandom<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)]!;
}

const TITLES = ["Essence Mascara", "Eyeshadow Palette", "Powder Canister", "Red Lipstick", "Nail Polish"];
const BRANDS = ["Essence", "Glamour", "Luxe", "Pure", "Nova"];
const CATEGORIES = ["beauty", "fragrances", "furniture", "groceries", "home-decoration"];

export const mockFactory = {
  product(overrides?: Partial<Product>): Product {
    const id = nextId();
    return {
      id,
      title: pickRandom(TITLES),
      description: "A high-quality product perfect for everyday use.",
      category: pickRandom(CATEGORIES),
      price: parseFloat((Math.random() * 100 + 5).toFixed(2)),
      discountPercentage: parseFloat((Math.random() * 20).toFixed(2)),
      rating: parseFloat((Math.random() * 2 + 3).toFixed(2)),
      stock: Math.floor(Math.random() * 100),
      tags: ["popular", "new"],
      brand: pickRandom(BRANDS),
      sku: `SKU-${id}`,
      weight: parseFloat((Math.random() * 5 + 0.5).toFixed(1)),
      dimensions: { width: 10, height: 10, depth: 5 },
      warrantyInformation: "1 year warranty",
      shippingInformation: "Ships in 2-3 days",
      availabilityStatus: "In Stock",
      reviews: [],
      returnPolicy: "30 days return policy",
      minimumOrderQuantity: 1,
      meta: {
        createdAt: "2024-01-01T00:00:00.000Z",
        updatedAt: "2024-01-01T00:00:00.000Z",
        barcode: `BARCODE-${id}`,
        qrCode: `https://assets.dummyjson.com/public/qr-code.png`,
      },
      thumbnail: `https://cdn.dummyjson.com/products/images/${id}/thumbnail.png`,
      images: [
        `https://cdn.dummyjson.com/products/images/${id}/1.png`,
        `https://cdn.dummyjson.com/products/images/${id}/2.png`,
      ],
      ...overrides,
    };
  },

  productList(count: number = 5, overrides?: Partial<Product>): Product[] {
    return Array.from({ length: count }, () => mockFactory.product(overrides));
  },

  productsResponse(
    products?: Product[],
    options?: { total?: number; skip?: number; limit?: number },
  ): ProductsResponse {
    const list = products ?? mockFactory.productList(5);
    return {
      products: list,
      total: options?.total ?? list.length,
      skip: options?.skip ?? 0,
      limit: options?.limit ?? 20,
    };
  },

  category(overrides?: Partial<ProductCategory>): ProductCategory {
    const slug = pickRandom(CATEGORIES);
    return {
      slug,
      name: slug.charAt(0).toUpperCase() + slug.slice(1).replace(/-/g, " "),
      url: `https://dummyjson.com/products/category/${slug}`,
      ...overrides,
    };
  },

  categoryList(count: number = 5): ProductCategory[] {
    return CATEGORIES.slice(0, count).map((slug) => ({
      slug,
      name: slug.charAt(0).toUpperCase() + slug.slice(1).replace(/-/g, " "),
      url: `https://dummyjson.com/products/category/${slug}`,
    }));
  },
};
