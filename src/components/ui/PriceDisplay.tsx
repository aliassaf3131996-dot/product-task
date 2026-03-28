import React from "react";
import { View } from "react-native";
import { AppText } from "@/components/ui/AppText";

interface PriceDisplayProps {
  price: number;
  discountPercentage: number;
  size?: "sm" | "md" | "lg";
}

function calcDiscountedPrice(price: number, discount: number): number {
  return price * (1 - discount / 100);
}

/**
 * Displays price with optional strikethrough original price.
 * Wrapped in direction:"ltr" so numbers always render LTR in RTL layouts.
 */
export function PriceDisplay({
  price,
  discountPercentage,
  size = "md",
}: PriceDisplayProps): React.JSX.Element {
  const hasDiscount = discountPercentage > 0;
  const finalPrice = hasDiscount
    ? calcDiscountedPrice(price, discountPercentage)
    : price;

  const priceVariant = size === "lg" ? "h3" : size === "md" ? "body" : "caption";
  const originalVariant = size === "lg" ? "body" : "caption";

  return (
    // direction:"ltr" locks numbers to LTR regardless of app RTL setting
    <View style={{ direction: "ltr" }} className="flex-row items-baseline gap-1">
      <AppText variant={priceVariant} className="font-bold text-primary-600 dark:text-primary-400">
        ${finalPrice.toFixed(2)}
      </AppText>
      {hasDiscount && (
        <AppText
          variant={originalVariant}
          color="secondary"
          className="line-through"
        >
          ${price.toFixed(2)}
        </AppText>
      )}
    </View>
  );
}
