import type { LinkingOptions } from "@react-navigation/native";
import type { MainTabParamList } from "@/types/navigation.types";

export const linking: LinkingOptions<MainTabParamList> = {
  prefixes: ["architectx://", "https://architectx.app"],
  config: {
    screens: {
      ProductsTab: {
        screens: {
          ProductList: "products",
          ProductDetail: "products/:productId",
        },
      },
      FavoritesTab: {
        screens: {
          FavoritesList: "favorites",
          ProductDetail: "favorites/products/:productId",
        },
      },
      SettingsTab: "settings",
    },
  },
};
