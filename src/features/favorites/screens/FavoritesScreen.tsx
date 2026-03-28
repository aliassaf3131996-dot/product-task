import React, { useCallback, useMemo, useState } from "react";
import { FlatList, Pressable, Text, View } from "react-native";
import { useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { useTranslation } from "react-i18next";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import LottieView from "lottie-react-native";
import { MoreHorizontal, Trash2 } from "lucide-react-native";

import { AppText } from "@/components/ui/AppText";
import { useFavoritesStore } from "@/stores/favorites.store";
import { ProductCard } from "@/features/products/components/ProductCard";
import type { Product } from "@/types/product.types";
import type { FavoritesStackParamList } from "@/types/navigation.types";

// eslint-disable-next-line @typescript-eslint/no-var-requires
const emptyHeartAnimation = require("@/assets/lottie/empty-heart.json");

type NavProp = NativeStackNavigationProp<FavoritesStackParamList, "FavoritesList">;

const NUM_COLUMNS = 2;
const COLUMN_GAP  = 12;
const H_PADDING   = 16;

// ── Favorite card wrapper with 3-dot context menu ─────────────
interface FavoriteCardWrapperProps {
  product: Product;
  onPress: (p: Product) => void;
  onRemove: (id: number) => void;
  isMenuOpen: boolean;
  onMenuOpen: () => void;
  onMenuClose: () => void;
}

function FavoriteCardWrapper({
  product,
  onPress,
  onRemove,
  isMenuOpen,
  onMenuOpen,
  onMenuClose,
}: FavoriteCardWrapperProps): React.JSX.Element {
  const { t } = useTranslation();

  return (
    <View style={{ flex: 1, position: "relative" }}>
      <ProductCard product={product} onPress={onPress} />

      {/* 3-dot button — floats over the image */}
      <Pressable
        onPress={isMenuOpen ? onMenuClose : onMenuOpen}
        hitSlop={8}
        accessibilityRole="button"
        accessibilityLabel={t("favorites.remove")}
        style={{
          position: "absolute",
          top: 6,
          right: 6,
          zIndex: 20,
          backgroundColor: "rgba(0,0,0,0.38)",
          borderRadius: 14,
          padding: 5,
        }}
      >
        <MoreHorizontal size={13} color="#ffffff" />
      </Pressable>

      {/* Card overlay — covers the whole card, centered remove button */}
      {isMenuOpen && (
        <Pressable
          onPress={onMenuClose}
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            zIndex: 30,
            borderRadius: 16,
            backgroundColor: "rgba(0,0,0,0.45)",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Pressable
            onPress={() => {
              onRemove(product.id);
              onMenuClose();
            }}
            style={({ pressed }) => ({
              flexDirection: "row",
              alignItems: "center",
              gap: 8,
              paddingHorizontal: 20,
              paddingVertical: 11,
              borderRadius: 50,
              backgroundColor: pressed ? "#dc2626" : "#ef4444",
            })}
          >
            <Trash2 size={15} color="#ffffff" />
            <Text style={{ color: "#ffffff", fontSize: 13, fontWeight: "600" }}>
              {t("favorites.remove")}
            </Text>
          </Pressable>
        </Pressable>
      )}
    </View>
  );
}

// ── Main screen ────────────────────────────────────────────────
export function FavoritesScreen(): React.JSX.Element {
  const { t } = useTranslation();
  const navigation = useNavigation<NavProp>();
  const insets = useSafeAreaInsets();

  const items         = useFavoritesStore((s) => s.items);
  const removeFavorite = useFavoritesStore((s) => s.removeFavorite);
  const favorites     = useMemo(() => Object.values(items), [items]);

  const [openMenuId, setOpenMenuId] = useState<number | null>(null);

  const closeMenu = useCallback(() => setOpenMenuId(null), []);

  const handleProductPress = useCallback(
    (product: Product) => {
      setOpenMenuId(null);
      navigation.navigate("ProductDetail", {
        productId: product.id,
        productTitle: product.title,
      });
    },
    [navigation],
  );

  const handleRemove = useCallback(
    (id: number) => removeFavorite(id),
    [removeFavorite],
  );

  const renderItem = useCallback(
    ({ item }: { item: Product }) => (
      <FavoriteCardWrapper
        product={item}
        onPress={handleProductPress}
        onRemove={handleRemove}
        isMenuOpen={openMenuId === item.id}
        onMenuOpen={() => setOpenMenuId(item.id)}
        onMenuClose={closeMenu}
      />
    ),
    [handleProductPress, handleRemove, openMenuId, closeMenu],
  );

  const keyExtractor = useCallback((item: Product) => String(item.id), []);

  const EmptyComponent = useCallback(
    () => (
      <View className="flex-1 items-center justify-center px-8 py-16">
        <LottieView
          source={emptyHeartAnimation}
          autoPlay
          loop
          style={{ width: 180, height: 180 }}
        />
        <AppText variant="h3" align="text-center" className="mt-4">
          {t("favorites.empty")}
        </AppText>
        <AppText variant="body" color="secondary" align="text-center" className="mt-2">
          {t("favorites.emptyDesc")}
        </AppText>
      </View>
    ),
    [t],
  );

  return (
    <View
      className="flex-1 bg-gray-50 dark:bg-gray-900"
      style={{ paddingTop: insets.top }}
    >
      {/* ── Page header ───────────────────────────────── */}
      <View className="px-5 pb-1 pt-4">
        <AppText variant="h2" className="font-bold tracking-tight">
          {t("favorites.title")}
        </AppText>
        <AppText variant="caption" color="secondary" className="mt-0.5">
          {t("favorites.subtitle")}
        </AppText>
      </View>

      {/* ── 2-column grid ─────────────────────────────── */}
      <FlatList
        data={favorites}
        renderItem={renderItem}
        keyExtractor={keyExtractor}
        numColumns={NUM_COLUMNS}
        columnWrapperStyle={{ gap: COLUMN_GAP, paddingHorizontal: H_PADDING }}
        contentContainerStyle={{ paddingTop: 8, paddingBottom: 24, flexGrow: 1 }}
        ListEmptyComponent={EmptyComponent}
        showsVerticalScrollIndicator={false}
        onScrollBeginDrag={closeMenu}
        removeClippedSubviews
        initialNumToRender={10}
        maxToRenderPerBatch={10}
        keyboardShouldPersistTaps="handled"
      />
    </View>
  );
}
