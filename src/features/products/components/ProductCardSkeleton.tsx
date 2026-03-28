import React from "react";
import { View } from "react-native";
import { Skeleton } from "@/components/ui/Skeleton";

/**
 * Shimmer skeleton that matches the ProductCard layout.
 * Used while products are loading.
 */
export function ProductCardSkeleton(): React.JSX.Element {
  return (
    <View className="mb-3 overflow-hidden rounded-2xl bg-white shadow-sm dark:bg-gray-800">
      {/* Thumbnail */}
      <Skeleton width="100%" height={160} borderRadius={0} />

      <View className="p-3">
        {/* Brand */}
        <Skeleton width="30%" height={10} />

        {/* Title */}
        <View className="mt-2">
          <Skeleton width="85%" height={14} />
          <View className="mt-1">
            <Skeleton width="60%" height={14} />
          </View>
        </View>

        {/* Rating */}
        <View className="mt-3">
          <Skeleton width="50%" height={12} />
        </View>

        {/* Price row */}
        <View className="mt-2 flex-row items-center justify-between">
          <Skeleton width="40%" height={16} />
          <Skeleton width={36} height={36} borderRadius={18} />
        </View>
      </View>
    </View>
  );
}

/**
 * 2-column grid of skeleton cards matching the ProductListScreen layout.
 */
export function ProductGridSkeleton(): React.JSX.Element {
  return (
    <>
      {Array.from({ length: 3 }).map((_, row) => (
        <View key={row} className="mb-3 flex-row gap-3">
          <View className="flex-1">
            <ProductCardSkeleton />
          </View>
          <View className="flex-1">
            <ProductCardSkeleton />
          </View>
        </View>
      ))}
    </>
  );
}
