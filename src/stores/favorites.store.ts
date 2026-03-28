import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

import { mmkvStorage } from "@/utils/storage";
import type { Product } from "@/types/product.types";

interface FavoritesState {
  /** Map of productId → Product for O(1) lookups */
  items: Record<number, Product>;
  isFavorite: (id: number) => boolean;
  addFavorite: (product: Product) => void;
  removeFavorite: (id: number) => void;
  toggleFavorite: (product: Product) => void;
  clearFavorites: () => void;
  getFavoritesList: () => Product[];
}

export const useFavoritesStore = create<FavoritesState>()(
  persist(
    (set, get) => ({
      items: {},

      isFavorite: (id: number): boolean => id in get().items,

      addFavorite: (product: Product): void => {
        set((s) => ({ items: { ...s.items, [product.id]: product } }));
      },

      removeFavorite: (id: number): void => {
        set((s) => {
          const next = { ...s.items };
          delete next[id];
          return { items: next };
        });
      },

      toggleFavorite: (product: Product): void => {
        if (get().isFavorite(product.id)) {
          get().removeFavorite(product.id);
        } else {
          get().addFavorite(product);
        }
      },

      clearFavorites: (): void => {
        set({ items: {} });
      },

      getFavoritesList: (): Product[] => Object.values(get().items),
    }),
    {
      name: "favorites-storage",
      storage: createJSONStorage(() => mmkvStorage),
    },
  ),
);
