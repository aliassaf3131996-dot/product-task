import React from "react";
import { View } from "react-native";
import { Star } from "lucide-react-native";
import { AppText } from "@/components/ui/AppText";
import { theme } from "@/config/theme";

interface RatingStarsProps {
  rating: number;
  reviewCount?: number;
  size?: number;
  showCount?: boolean;
}

const MAX_STARS = 5;

/**
 * Star rating display. Stars always LTR-locked (star order is universal).
 */
export function RatingStars({
  rating,
  reviewCount,
  size = 14,
  showCount = true,
}: RatingStarsProps): React.JSX.Element {
  const filled = Math.round(rating);

  return (
    <View style={{ direction: "ltr" }} className="flex-row items-center gap-1">
      {Array.from({ length: MAX_STARS }).map((_, i) => (
        <Star
          key={i}
          size={size}
          color={i < filled ? theme.colors.warning : theme.colors.gray[300]}
          fill={i < filled ? theme.colors.warning : "transparent"}
        />
      ))}
      <AppText variant="caption" color="secondary" className="ms-1">
        {rating.toFixed(1)}
      </AppText>
      {showCount && reviewCount !== undefined && (
        <AppText variant="caption" color="secondary">
          ({reviewCount})
        </AppText>
      )}
    </View>
  );
}
