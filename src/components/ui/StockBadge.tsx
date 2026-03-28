import React from "react";
import { View } from "react-native";
import { AppText } from "@/components/ui/AppText";
import { useTranslation } from "react-i18next";

interface StockBadgeProps {
  status: string; // "In Stock" | "Out of Stock" | "Low Stock" (from API)
}

const STATUS_STYLES: Record<string, { container: string; text: string }> = {
  "In Stock": {
    container: "bg-green-100 dark:bg-green-900/30",
    text: "text-green-700 dark:text-green-400",
  },
  "Out of Stock": {
    container: "bg-red-100 dark:bg-red-900/30",
    text: "text-red-700 dark:text-red-400",
  },
  "Low Stock": {
    container: "bg-amber-100 dark:bg-amber-900/30",
    text: "text-amber-700 dark:text-amber-400",
  },
};

const DEFAULT_STYLE = {
  container: "bg-gray-100 dark:bg-gray-800",
  text: "text-gray-600 dark:text-gray-400",
};

/**
 * Colored badge that reflects product availability status from the API.
 */
export function StockBadge({ status }: StockBadgeProps): React.JSX.Element {
  const { t } = useTranslation();
  const styles = STATUS_STYLES[status] ?? DEFAULT_STYLE;

  const label =
    status === "In Stock"
      ? t("products.stock")
      : status === "Out of Stock"
        ? t("products.outOfStock")
        : status === "Low Stock"
          ? t("products.lowStock")
          : status;

  return (
    <View className={`rounded-full px-3 py-1 ${styles.container}`}>
      <AppText variant="caption" className={`font-semibold ${styles.text}`}>
        {label}
      </AppText>
    </View>
  );
}
