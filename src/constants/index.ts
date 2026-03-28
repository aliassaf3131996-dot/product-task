// ── Screen Names ─────────────────────────────────────────

export const SCREENS = {
  PRODUCTS: {
    LIST: "ProductList",
    DETAIL: "ProductDetail",
  },
  TABS: {
    PRODUCTS: "ProductsTab",
    FAVORITES: "FavoritesTab",
    SETTINGS: "SettingsTab",
  },
} as const;

// ── Query Keys ────────────────────────────────────────────

export const QUERY_KEYS = {
  PRODUCTS: {
    ALL: "products",
    DETAIL: "product",
    CATEGORIES: "categories",
  },
} as const;

// ── Storage Keys ──────────────────────────────────────────

export const STORAGE_KEYS = {
  UI: "ui-storage",
  FAVORITES: "favorites-storage",
  LANGUAGE: "language",
} as const;
