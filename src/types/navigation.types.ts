import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import type { BottomTabScreenProps } from "@react-navigation/bottom-tabs";
import type { CompositeScreenProps, NavigatorScreenParams } from "@react-navigation/native";

// ── Products Stack ───────────────────────────────────────

export type ProductsStackParamList = {
  ProductList: undefined;
  ProductDetail: { productId: number; productTitle: string };
};

export type ProductsStackScreenProps<T extends keyof ProductsStackParamList> =
  NativeStackScreenProps<ProductsStackParamList, T>;

// ── Favorites Stack ──────────────────────────────────────

export type FavoritesStackParamList = {
  FavoritesList: undefined;
  ProductDetail: { productId: number; productTitle: string };
};

export type FavoritesStackScreenProps<T extends keyof FavoritesStackParamList> =
  NativeStackScreenProps<FavoritesStackParamList, T>;

// ── Main Tabs ────────────────────────────────────────────

export type MainTabParamList = {
  ProductsTab: NavigatorScreenParams<ProductsStackParamList>;
  FavoritesTab: NavigatorScreenParams<FavoritesStackParamList>;
  SettingsTab: undefined;
};

export type MainTabScreenProps<T extends keyof MainTabParamList> = CompositeScreenProps<
  BottomTabScreenProps<MainTabParamList, T>,
  NativeStackScreenProps<ProductsStackParamList>
>;

// ── Global declaration for useNavigation ─────────────────

declare global {
  namespace ReactNavigation {
    interface RootParamList extends MainTabParamList {}
  }
}
