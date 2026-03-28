import React, { useCallback } from "react";
import { View, Pressable } from "react-native";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSequence,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import { useNavigation, useRoute } from "@react-navigation/native";
import type { RouteProp } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { useTranslation } from "react-i18next";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Heart, ArrowLeft, Tag, Package, Star, Truck, RotateCcw, ShieldCheck } from "lucide-react-native";

import { ScreenWrapper } from "@/components/ui/ScreenWrapper";
import { AppText } from "@/components/ui/AppText";
import { PriceDisplay } from "@/components/ui/PriceDisplay";
import { RatingStars } from "@/components/ui/RatingStars";
import { StockBadge } from "@/components/ui/StockBadge";
import { Skeleton } from "@/components/ui/Skeleton";
import { useProductDetail } from "../hooks/useProductDetail";
import { useFavorites } from "../hooks/useFavorites";
import { ImageGallery } from "../components/ImageGallery";
import type { ProductsStackParamList } from "@/types/navigation.types";
import { theme } from "@/config/theme";
import { useColorScheme } from "nativewind";

type NavProp = NativeStackNavigationProp<ProductsStackParamList, "ProductDetail">;
type RouteType = RouteProp<ProductsStackParamList, "ProductDetail">;

const HEART_SPRING = { damping: 4, stiffness: 400 };

export function ProductDetailScreen(): React.JSX.Element {
  const { t } = useTranslation();
  const navigation = useNavigation<NavProp>();
  const route = useRoute<RouteType>();
  const { productId } = route.params;
  const { colorScheme } = useColorScheme();
  const isDark = colorScheme === "dark";
  const insets = useSafeAreaInsets();

  const { data: product, isLoading, isError } = useProductDetail(productId);
  const { isFavorite, toggle } = useFavorites(product);

  const heartScale = useSharedValue(1);
  const heartStyle = useAnimatedStyle(() => ({
    transform: [{ scale: heartScale.value }],
  }));

  const handleFavoritePress = useCallback(() => {
    heartScale.value = withSequence(
      withSpring(1.35, HEART_SPRING),
      withTiming(1, { duration: 200 }),
    );
    toggle();
  }, [heartScale, toggle]);

  const iconColor = isDark ? "#ffffff" : "#111827";
  const secondaryIconColor = isDark ? theme.colors.gray[400] : theme.colors.gray[500];

  if (isLoading) {
    return (
      <ScreenWrapper bg="default" edges={["bottom"]} scrollable keyboardAvoiding={false}>
        <Skeleton width="100%" height={288} borderRadius={0} />
        <View className="px-4 pt-4">
          <Skeleton width="60%" height={28} />
          <View className="mt-2">
            <Skeleton width="40%" height={16} />
          </View>
          <View className="mt-4">
            <Skeleton width="100%" height={14} />
            <View className="mt-1">
              <Skeleton width="90%" height={14} />
            </View>
            <View className="mt-1">
              <Skeleton width="70%" height={14} />
            </View>
          </View>
        </View>
      </ScreenWrapper>
    );
  }

  if (isError || !product) {
    return (
      <ScreenWrapper bg="muted" edges={["bottom"]}>
        <View className="flex-1 items-center justify-center px-8">
          <AppText variant="h3" align="text-center">
            {t("products.errorTitle")}
          </AppText>
          <AppText variant="body" color="secondary" align="text-center" className="mt-2">
            {t("products.errorDesc")}
          </AppText>
          <Pressable
            onPress={() => navigation.goBack()}
            className="mt-4 rounded-xl bg-primary-500 px-6 py-3"
          >
            <AppText variant="label" className="text-white">
              {t("common.back")}
            </AppText>
          </Pressable>
        </View>
      </ScreenWrapper>
    );
  }

  return (
    <ScreenWrapper bg="default" edges={["bottom"]} scrollable keyboardAvoiding={false}>
      {/* Back button — positioned below status bar using safe area insets */}
      <View
        className="absolute start-4 z-10"
        style={{ top: insets.top + 8 }}
      >
        <Pressable
          onPress={() => navigation.goBack()}
          className="rounded-full bg-white/90 p-2.5 shadow dark:bg-gray-800/90"
          accessibilityRole="button"
          accessibilityLabel={t("common.back")}
        >
          <ArrowLeft size={22} color={iconColor} />
        </Pressable>
      </View>

      {/* Favorite button — same vertical position */}
      <View
        className="absolute end-4 z-10"
        style={{ top: insets.top + 8 }}
      >
        <Pressable
          onPress={handleFavoritePress}
          className={`rounded-full p-2 shadow-sm ${
            isFavorite
              ? "bg-red-50 dark:bg-red-900/30"
              : "bg-white/90 dark:bg-gray-800/90"
          }`}
          accessibilityRole="button"
          accessibilityLabel={
            isFavorite ? t("favorites.remove") : t("products.addedToFavorites")
          }
        >
          <Animated.View style={heartStyle}>
            <Heart
              size={22}
              color={isFavorite ? "#ef4444" : iconColor}
              fill={isFavorite ? "#ef4444" : "transparent"}
            />
          </Animated.View>
        </Pressable>
      </View>

      {/* Image Gallery */}
      <ImageGallery images={product.images} title={product.title} />

      {/* Product Info */}
      <View className="px-4 pt-4 pb-8">
        {/* Brand + Category + Stock */}
        <View className="flex-row items-center justify-between">
          <View className="flex-row items-center gap-2">
            <View className="rounded-full bg-primary-50 px-3 py-1 dark:bg-primary-500/10">
              <AppText variant="caption" color="primary" className="font-semibold capitalize">
                {product.brand || product.category}
              </AppText>
            </View>
            <View className="rounded-full bg-gray-100 px-3 py-1 dark:bg-gray-700">
              <AppText variant="caption" color="secondary" className="capitalize">
                {product.category}
              </AppText>
            </View>
          </View>
          <StockBadge status={product.availabilityStatus} />
        </View>

        {/* Title */}
        <AppText variant="h2" className="mt-3 leading-tight">
          {product.title}
        </AppText>

        {/* Rating */}
        <View className="mt-2">
          <RatingStars
            rating={product.rating}
            reviewCount={product.reviews.length}
            size={16}
          />
        </View>

        {/* Price */}
        <View className="mt-3">
          <PriceDisplay
            price={product.price}
            discountPercentage={product.discountPercentage}
            size="lg"
          />
          {product.discountPercentage > 0 && (
            <AppText variant="caption" color="secondary" className="mt-1">
              {Math.round(product.discountPercentage)}% {t("products.discount")}
            </AppText>
          )}
        </View>

        {/* Divider */}
        <View className="my-4 h-px bg-gray-100 dark:bg-gray-800" />

        {/* Description */}
        <AppText variant="label" color="secondary" className="mb-2 uppercase tracking-wider">
          {t("products.description")}
        </AppText>
        <AppText variant="body" color="secondary" className="leading-relaxed">
          {product.description}
        </AppText>

        {/* Details Grid */}
        <View className="my-4 h-px bg-gray-100 dark:bg-gray-800" />

        <View className="gap-3">
          <DetailRow
            icon={<Tag size={16} color={secondaryIconColor} />}
            label={t("products.sku")}
            value={product.sku}
          />
          <DetailRow
            icon={<Package size={16} color={secondaryIconColor} />}
            label={t("products.minimumOrder")}
            value={String(product.minimumOrderQuantity)}
          />
          <DetailRow
            icon={<Truck size={16} color={secondaryIconColor} />}
            label={t("products.shipping")}
            value={product.shippingInformation}
          />
          <DetailRow
            icon={<RotateCcw size={16} color={secondaryIconColor} />}
            label={t("products.returnPolicy")}
            value={product.returnPolicy}
          />
          <DetailRow
            icon={<ShieldCheck size={16} color={secondaryIconColor} />}
            label={t("products.warranty")}
            value={product.warrantyInformation}
          />
        </View>

        {/* Tags */}
        {product.tags.length > 0 && (
          <>
            <View className="my-4 h-px bg-gray-100 dark:bg-gray-800" />
            <View className="flex-row flex-wrap gap-2">
              {product.tags.map((tag) => (
                <View
                  key={tag}
                  className="rounded-full border border-primary-200 px-3 py-1 dark:border-primary-500/30"
                >
                  <AppText variant="caption" color="primary">
                    #{tag}
                  </AppText>
                </View>
              ))}
            </View>
          </>
        )}

        {/* Reviews */}
        {product.reviews.length > 0 && (
          <>
            <View className="my-4 h-px bg-gray-100 dark:bg-gray-800" />
            <AppText variant="label" color="secondary" className="mb-3 uppercase tracking-wider">
              {t("products.reviews")}
            </AppText>
            {product.reviews.map((review, index) => (
              <ReviewCard key={index} review={review} />
            ))}
          </>
        )}
      </View>
    </ScreenWrapper>
  );
}

// ── Sub-components ────────────────────────────────────────────

interface DetailRowProps {
  icon: React.ReactNode;
  label: string;
  value: string;
}

function DetailRow({ icon, label, value }: DetailRowProps): React.JSX.Element {
  return (
    <View className="flex-row items-start gap-3">
      <View className="mt-0.5">{icon}</View>
      <View className="flex-1">
        <AppText variant="caption" color="secondary">
          {label}
        </AppText>
        <AppText variant="body" className="mt-0.5">
          {value}
        </AppText>
      </View>
    </View>
  );
}

interface ReviewCardProps {
  review: {
    rating: number;
    comment: string;
    date: string;
    reviewerName: string;
  };
}

function ReviewCard({ review }: ReviewCardProps): React.JSX.Element {
  const formattedDate = new Date(review.date).toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });

  return (
    <View className="mb-3 rounded-xl bg-gray-50 p-3 dark:bg-gray-800">
      <View className="flex-row items-center justify-between">
        <AppText variant="label">{review.reviewerName}</AppText>
        <AppText variant="caption" color="secondary">
          {formattedDate}
        </AppText>
      </View>
      <View className="mt-1 flex-row" style={{ direction: "ltr" }}>
        {Array.from({ length: 5 }).map((_, i) => (
          <View key={i} className="me-0.5">
            <Star
              size={12}
              color={i < review.rating ? theme.colors.warning : theme.colors.gray[300]}
              fill={i < review.rating ? theme.colors.warning : "transparent"}
            />
          </View>
        ))}
      </View>
      <AppText variant="caption" color="secondary" className="mt-1 leading-relaxed">
        {review.comment}
      </AppText>
    </View>
  );
}
