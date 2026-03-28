import { useCallback } from "react";
import ReactNativeHapticFeedback from "react-native-haptic-feedback";

import { useFavoritesStore } from "@/stores/favorites.store";
import { useToast } from "@/components/feedback/ToastProvider";
import type { Product } from "@/types/product.types";
import { useTranslation } from "react-i18next";

const HAPTIC_OPTIONS = { enableVibrateFallback: true, ignoreAndroidSystemSettings: false };

/**
 * Thin ViewModel hook over useFavoritesStore.
 * Adds haptic feedback and toast notifications on toggle.
 */
export function useFavorites(product?: Product) {
  const { t } = useTranslation();
  const { showToast } = useToast();
  const isFavorite = useFavoritesStore((s) =>
    product ? s.isFavorite(product.id) : false,
  );
  const toggleFavorite = useFavoritesStore((s) => s.toggleFavorite);

  const toggle = useCallback(() => {
    if (!product) return;

    ReactNativeHapticFeedback.trigger("impactMedium", HAPTIC_OPTIONS);
    toggleFavorite(product);

    const msg = isFavorite
      ? t("products.removedFromFavorites")
      : t("products.addedToFavorites");

    showToast(msg, { type: isFavorite ? "info" : "success" });
  }, [product, isFavorite, toggleFavorite, t, showToast]);

  return { isFavorite, toggle };
}
