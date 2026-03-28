import React, { useCallback, useRef, useState } from "react";
import { Dimensions, ScrollView, View } from "react-native";
import { Image } from "react-native";
import { theme } from "@/config/theme";

interface ImageGalleryProps {
  images: string[];
  title: string;
}

const { width: SCREEN_WIDTH } = Dimensions.get("window");

/**
 * Horizontal swipeable image gallery with pagination dots.
 * Each page is full-width; dots reflect current position.
 */
export function ImageGallery({ images, title }: ImageGalleryProps): React.JSX.Element {
  const [activeIndex, setActiveIndex] = useState(0);
  const scrollRef = useRef<ScrollView>(null);

  const handleScroll = useCallback(
    (e: { nativeEvent: { contentOffset: { x: number } } }) => {
      const index = Math.round(e.nativeEvent.contentOffset.x / SCREEN_WIDTH);
      setActiveIndex(index);
    },
    [],
  );

  if (images.length === 0) return <View className="h-72 bg-gray-100 dark:bg-gray-800" />;

  return (
    <View>
      <ScrollView
        ref={scrollRef}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onMomentumScrollEnd={handleScroll}
        scrollEventThrottle={16}
        bounces={false}
      >
        {images.map((uri, index) => (
          <View
            key={`${uri}-${index}`}
            style={{ width: SCREEN_WIDTH }}
            className="h-72 bg-gray-100 dark:bg-gray-800"
          >
            <Image
              source={{ uri }}
              style={{ width: SCREEN_WIDTH, height: 288 }}
              resizeMode="contain"
              accessibilityLabel={`${title} image ${index + 1}`}
            />
          </View>
        ))}
      </ScrollView>

      {/* Pagination dots — only shown if multiple images */}
      {images.length > 1 && (
        <View
          style={{ direction: "ltr" }}
          className="absolute bottom-3 w-full flex-row items-center justify-center gap-1.5"
        >
          {images.map((_, i) => (
            <View
              key={i}
              className="rounded-full"
              style={{
                width: i === activeIndex ? 20 : 6,
                height: 6,
                backgroundColor:
                  i === activeIndex
                    ? theme.colors.primary[500]
                    : "rgba(255,255,255,0.6)",
              }}
            />
          ))}
        </View>
      )}
    </View>
  );
}
