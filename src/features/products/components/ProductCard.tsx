import React, { useCallback } from "react";
import { Pressable, View } from "react-native";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withSequence,
  withTiming,
} from "react-native-reanimated";
import { Heart } from "lucide-react-native";

import { LazyImage } from "@/components/ui/LazyImage";
import { AppText } from "@/components/ui/AppText";
import { PriceDisplay } from "@/components/ui/PriceDisplay";
import { RatingStars } from "@/components/ui/RatingStars";
import { useFavorites } from "../hooks/useFavorites";
import type { Product } from "@/types/product.types";

interface ProductCardProps {
  product: Product;
  onPress: (product: Product) => void;
}

const CARD_SCALE_CONFIG = { damping: 15, stiffness: 300 };
const HEART_SPRING = { damping: 4, stiffness: 400 };

/**
 * Product card with:
 * - Scale animation on press
 * - Bouncy heart button animation on favorite toggle
 */
export const ProductCard = React.memo(function ProductCard({
  product,
  onPress,
}: ProductCardProps): React.JSX.Element {
  const { isFavorite, toggle } = useFavorites(product);

  // Card press scale
  const cardScale = useSharedValue(1);
  const cardStyle = useAnimatedStyle(() => ({
    transform: [{ scale: cardScale.value }],
  }));

  // Heart bounce
  const heartScale = useSharedValue(1);
  const heartStyle = useAnimatedStyle(() => ({
    transform: [{ scale: heartScale.value }],
  }));

  const handlePressIn = useCallback(() => {
    cardScale.value = withSpring(0.97, CARD_SCALE_CONFIG);
  }, [cardScale]);

  const handlePressOut = useCallback(() => {
    cardScale.value = withSpring(1, CARD_SCALE_CONFIG);
  }, [cardScale]);

  const handlePress = useCallback(() => {
    onPress(product);
  }, [onPress, product]);

  const handleHeartPress = useCallback(() => {
    heartScale.value = withSequence(
      withSpring(1.35, HEART_SPRING),
      withTiming(1, { duration: 200 }),
    );
    toggle();
  }, [heartScale, toggle]);

  return (
    <Animated.View style={cardStyle} className="mb-3">
      <Pressable
        onPress={handlePress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        accessibilityRole="button"
        accessibilityLabel={product.title}
      >
        {/* Shadow layer — must NOT have overflow:hidden so shadow renders */}
        <View
          className="rounded-2xl bg-white dark:bg-gray-800"
          style={{
            shadowColor: "#000",
            shadowOffset: { width: 0, height: 6 },
            shadowOpacity: 0.09,
            shadowRadius: 14,
            elevation: 6,
          }}
        >
        {/* Clip layer — clips image to rounded corners */}
        <View className="overflow-hidden rounded-2xl">
          {/* Product Image */}
          <LazyImage
            uri={product.thumbnail}
            fallbackText={product.title}
            containerClassName="h-44 w-full"
          />

          {/* Content */}
          <View className="p-3">
            {/* Brand + Category row */}
            <View className="flex-row items-center justify-between">
              <AppText variant="caption" color="secondary" className="capitalize">
                {product.brand || product.category}
              </AppText>
              {product.discountPercentage > 0 && (
                <View className="rounded-full bg-red-100 px-2 py-0.5 dark:bg-red-900/30">
                  <AppText variant="caption" className="font-bold text-red-600 dark:text-red-400">
                    -{Math.round(product.discountPercentage)}%
                  </AppText>
                </View>
              )}
            </View>

            {/* Title */}
            <AppText
              variant="label"
              className="mt-1 leading-snug"
              numberOfLines={2}
            >
              {product.title}
            </AppText>

            {/* Rating */}
            <View className="mt-2">
              <RatingStars
                rating={product.rating}
                reviewCount={product.reviews.length}
                size={12}
              />
            </View>

            {/* Price + Favorite row */}
            <View className="mt-2 flex-row items-center justify-between">
              <PriceDisplay
                price={product.price}
                discountPercentage={product.discountPercentage}
                size="sm"
              />

              <Pressable
                onPress={handleHeartPress}
                hitSlop={12}
                accessibilityRole="button"
                accessibilityLabel={isFavorite ? "Remove from favorites" : "Add to favorites"}
              >
                <Animated.View
                  style={heartStyle}
                  className={`rounded-full p-2 ${isFavorite ? "bg-red-100 dark:bg-red-900/30" : "bg-gray-100 dark:bg-gray-700"}`}
                >
                  <Heart
                    size={18}
                    color={isFavorite ? "#ef4444" : "#9ca3af"}
                    fill={isFavorite ? "#ef4444" : "transparent"}
                  />
                </Animated.View>
              </Pressable>
            </View>
          </View>
        </View>
        </View>
      </Pressable>
    </Animated.View>
  );
});
