import React, { useState } from "react";
import { Image, View, ActivityIndicator } from "react-native";
import type { ImageProps } from "react-native";
import { cn } from "@/utils/cn";

interface LazyImageProps extends Omit<ImageProps, "source"> {
  uri: string;
  fallbackText?: string;
  containerClassName?: string;
}

export function LazyImage({ uri, fallbackText, containerClassName, className, ...props }: LazyImageProps) {
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);

  return (
    <View className={cn("overflow-hidden bg-gray-100 dark:bg-gray-800", containerClassName)}>
      {!hasError ? (
        <Image
          source={{ uri }}
          className={cn("h-full w-full", className)}
          onLoadEnd={() => setIsLoading(false)}
          onError={() => setHasError(true)}
          resizeMode="cover"
          accessibilityLabel={fallbackText}
          {...props}
        />
      ) : (
        <View className="flex-1 items-center justify-center">
          <View className="h-8 w-8 items-center justify-center rounded-full bg-gray-200 dark:bg-gray-700">
            <View className="h-4 w-4 rounded bg-gray-300 dark:bg-gray-600" />
          </View>
        </View>
      )}
      {isLoading && !hasError && (
        <View className="absolute inset-0 items-center justify-center">
          <ActivityIndicator size="small" color="#6366f1" />
        </View>
      )}
    </View>
  );
}
