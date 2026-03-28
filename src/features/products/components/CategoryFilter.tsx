import React, { useCallback } from "react";
import { Pressable, ScrollView, View, ActivityIndicator } from "react-native";
import { AppText } from "@/components/ui/AppText";
import { useTranslation } from "react-i18next";
import { theme } from "@/config/theme";
import type { ProductCategory } from "@/types/product.types";

interface CategoryFilterProps {
  categories: ProductCategory[];
  selected: string;
  onSelect: (slug: string) => void;
  isLoading?: boolean;
}

const ALL_SLUG = "";

/**
 * Horizontal scrollable category filter chips.
 * "All" chip always first; selected chip has primary fill.
 */
export function CategoryFilter({
  categories,
  selected,
  onSelect,
  isLoading = false,
}: CategoryFilterProps): React.JSX.Element {
  const { t } = useTranslation();

  const handleSelect = useCallback(
    (slug: string) => {
      onSelect(selected === slug ? ALL_SLUG : slug);
    },
    [onSelect, selected],
  );

  if (isLoading) {
    return (
      <View className="h-10 items-center justify-center">
        <ActivityIndicator size="small" color={theme.colors.primary[500]} />
      </View>
    );
  }

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerClassName="px-4 py-2 gap-2"
      keyboardShouldPersistTaps="handled"
    >
      <CategoryChip
        label={t("products.allCategories")}
        isSelected={selected === ALL_SLUG}
        onPress={() => onSelect(ALL_SLUG)}
      />
      {categories.map((cat) => (
        <CategoryChip
          key={cat.slug}
          label={cat.name}
          isSelected={selected === cat.slug}
          onPress={() => handleSelect(cat.slug)}
        />
      ))}
    </ScrollView>
  );
}

interface ChipProps {
  label: string;
  isSelected: boolean;
  onPress: () => void;
}

function CategoryChip({ label, isSelected, onPress }: ChipProps): React.JSX.Element {
  return (
    <Pressable
      onPress={onPress}
      className={`rounded-full px-4 py-2 ${
        isSelected
          ? "bg-primary-500"
          : "border border-gray-200 bg-white dark:border-gray-700 dark:bg-gray-800"
      }`}
      accessibilityRole="button"
      accessibilityState={{ selected: isSelected }}
    >
      <AppText
        variant="caption"
        className={`font-medium capitalize ${
          isSelected ? "text-white" : "text-gray-700 dark:text-gray-300"
        }`}
      >
        {label}
      </AppText>
    </Pressable>
  );
}
