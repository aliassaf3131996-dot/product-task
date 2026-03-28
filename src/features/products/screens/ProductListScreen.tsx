import React, { useCallback, useState, useRef, useEffect } from "react";
import { FlatList, View, ActivityIndicator } from "react-native";
import { useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { useTranslation } from "react-i18next";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import LottieView from "lottie-react-native";

import { AppText } from "@/components/ui/AppText";
import { SearchBar } from "@/components/ui/SearchBar";
import { useProducts } from "../hooks/useProducts";
import { useProductSearch } from "../hooks/useProductSearch";
import { useCategories } from "../hooks/useCategories";
import { useDebounce } from "@/hooks/useDebounce";
import { ProductCard } from "../components/ProductCard";
import { ProductGridSkeleton } from "../components/ProductCardSkeleton";
import { CategoryFilter } from "../components/CategoryFilter";
import type { Product } from "@/types/product.types";
import type { ProductsStackParamList } from "@/types/navigation.types";
import { theme } from "@/config/theme";

// eslint-disable-next-line @typescript-eslint/no-var-requires
const emptyBoxAnimation = require("@/assets/lottie/empty-box.json");
// eslint-disable-next-line @typescript-eslint/no-var-requires
const searchingAnimation = require("@/assets/lottie/searching.json");

const SEARCH_LOTTIE_MIN_MS = 900;

type NavProp = NativeStackNavigationProp<ProductsStackParamList, "ProductList">;

const NUM_COLUMNS = 2;
const COLUMN_GAP = 12;
const H_PADDING = 16;

export function ProductListScreen(): React.JSX.Element {
  const { t } = useTranslation();
  const navigation = useNavigation<NavProp>();
  const insets = useSafeAreaInsets();

  const [searchText, setSearchText] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("");
  const [lottieActive, setLottieActive] = useState(false);
  const lottieTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const debouncedSearch = useDebounce(searchText, 400);
  const categoriesQuery = useCategories();

  // Trigger Lottie for min SEARCH_LOTTIE_MIN_MS whenever search/category changes
  useEffect(() => {
    if (searchText.trim().length > 0 || selectedCategory !== "") {
      setLottieActive(true);
      if (lottieTimer.current) clearTimeout(lottieTimer.current);
      lottieTimer.current = setTimeout(() => setLottieActive(false), SEARCH_LOTTIE_MIN_MS);
    } else {
      if (lottieTimer.current) clearTimeout(lottieTimer.current);
      setLottieActive(false);
    }
    return () => {
      if (lottieTimer.current) clearTimeout(lottieTimer.current);
    };
  }, [searchText, selectedCategory]);

  const isFiltered = debouncedSearch.trim().length > 0 || selectedCategory !== "";
  const allProducts = useProducts();
  const filteredProducts = useProductSearch(debouncedSearch, selectedCategory);

  const {
    data,
    isLoading,
    isError,
    refreshing,
    onRefresh,
    onEndReached,
    onEndReachedThreshold,
    isFetchingNextPage,
  } = isFiltered ? filteredProducts : allProducts;

  // Show searching Lottie while timer is active OR while query is still loading
  const showSearchLottie = isFiltered && (lottieActive || isLoading);

  const handleProductPress = useCallback(
    (product: Product) => {
      navigation.navigate("ProductDetail", {
        productId: product.id,
        productTitle: product.title,
      });
    },
    [navigation],
  );

  const handleCategorySelect = useCallback((slug: string) => {
    setSelectedCategory(slug);
    setSearchText("");
  }, []);

  const handleSearchChange = useCallback((text: string) => {
    setSearchText(text);
    if (text.length > 0) setSelectedCategory("");
  }, []);

  const renderItem = useCallback(
    ({ item }: { item: Product }) => (
      <View style={{ flex: 1 }}>
        <ProductCard product={item} onPress={handleProductPress} />
      </View>
    ),
    [handleProductPress],
  );

  const keyExtractor = useCallback((item: Product) => String(item.id), []);

  const ListFooter = useCallback(() => {
    if (!isFetchingNextPage) return null;
    return (
      <View className="py-4">
        <ActivityIndicator color={theme.colors.primary[500]} />
      </View>
    );
  }, [isFetchingNextPage]);

  const ListEmpty = useCallback(() => {
    if (isLoading) return null;
    if (isError) {
      return (
        <View className="flex-1 items-center justify-center px-8 py-12">
          <AppText variant="h3" align="text-center">{t("products.errorTitle")}</AppText>
          <AppText variant="body" color="secondary" align="text-center" className="mt-2">
            {t("products.errorDesc")}
          </AppText>
        </View>
      );
    }
    return (
      <View className="flex-1 items-center justify-center px-8 py-12">
        <LottieView source={emptyBoxAnimation} autoPlay loop style={{ width: 180, height: 180 }} />
        <AppText variant="h3" align="text-center" className="mt-4">{t("products.noResults")}</AppText>
        <AppText variant="body" color="secondary" align="text-center" className="mt-2">
          {t("products.noResultsDesc")}
        </AppText>
      </View>
    );
  }, [isLoading, isError, t]);

  const ListHeader = useCallback(
    () => (
      <CategoryFilter
        categories={categoriesQuery.data ?? []}
        selected={selectedCategory}
        onSelect={handleCategorySelect}
        isLoading={categoriesQuery.isLoading}
      />
    ),
    [categoriesQuery.data, categoriesQuery.isLoading, selectedCategory, handleCategorySelect],
  );

  return (
    <View
      className="flex-1 bg-gray-50 dark:bg-gray-900"
      style={{ paddingTop: insets.top }}
    >
      {/* ── Page header ───────────────────────────────── */}
      <View className="px-5 pb-1 pt-4">
        <AppText variant="h2" className="font-bold tracking-tight">
          {t("products.title")}
        </AppText>
        <AppText variant="caption" color="secondary" className="mt-0.5">
          {t("products.subtitle")}
        </AppText>
      </View>

      {/* ── Search bar ────────────────────────────────── */}
      <SearchBar
        value={searchText}
        onChangeText={handleSearchChange}
        onClear={() => setSearchText("")}
      />

      {/* ── List ──────────────────────────────────────── */}
      {showSearchLottie ? (
        /* Searching Lottie — shown for at least SEARCH_LOTTIE_MIN_MS */
        <View className="flex-1 items-center justify-center">
          <LottieView
            source={searchingAnimation}
            autoPlay
            loop
            style={{ width: 200, height: 60 }}
          />
          <AppText variant="caption" color="secondary" className="mt-4">
            {t("common.search")}
          </AppText>
        </View>
      ) : isLoading && !isFiltered ? (
        /* Initial skeleton — only for first load without a filter */
        <View style={{ paddingHorizontal: H_PADDING }}>
          <CategoryFilter categories={[]} selected="" onSelect={() => undefined} isLoading />
          <ProductGridSkeleton />
        </View>
      ) : (
        <FlatList
          data={data}
          renderItem={renderItem}
          keyExtractor={keyExtractor}
          numColumns={NUM_COLUMNS}
          columnWrapperStyle={{ gap: COLUMN_GAP, paddingHorizontal: H_PADDING }}
          contentContainerStyle={{ paddingBottom: 24, gap: 0 }}
          ListHeaderComponent={ListHeader}
          ListEmptyComponent={ListEmpty}
          ListFooterComponent={ListFooter}
          onEndReached={onEndReached}
          onEndReachedThreshold={onEndReachedThreshold}
          refreshing={refreshing}
          onRefresh={onRefresh}
          showsVerticalScrollIndicator={false}
          removeClippedSubviews
          initialNumToRender={10}
          maxToRenderPerBatch={10}
          windowSize={10}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
        />
      )}
    </View>
  );
}
