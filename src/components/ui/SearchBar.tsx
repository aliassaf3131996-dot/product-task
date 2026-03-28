import React, { useCallback, useRef } from "react";
import { Pressable, TextInput, View } from "react-native";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  interpolateColor,
} from "react-native-reanimated";
import { Search, X } from "lucide-react-native";
import { useTranslation } from "react-i18next";
import { theme } from "@/config/theme";
import { useColorScheme } from "nativewind";

interface SearchBarProps {
  value: string;
  onChangeText: (text: string) => void;
  onClear?: () => void;
  placeholder?: string;
  autoFocus?: boolean;
}

/**
 * Animated search bar that highlights border on focus.
 */
export function SearchBar({
  value,
  onChangeText,
  onClear,
  placeholder,
  autoFocus = false,
}: SearchBarProps): React.JSX.Element {
  const { t } = useTranslation();
  const { colorScheme } = useColorScheme();
  const focused = useSharedValue(0);
  const inputRef = useRef<TextInput>(null);

  const isDark = colorScheme === "dark";
  const iconColor = isDark ? theme.colors.gray[400] : theme.colors.gray[500];

  const animatedBorder = useAnimatedStyle(() => ({
    borderColor: interpolateColor(
      focused.value,
      [0, 1],
      [
        isDark ? theme.colors.gray[700] : theme.colors.gray[200],
        theme.colors.primary[500],
      ],
    ),
  }));

  const handleFocus = useCallback(() => {
    focused.value = withTiming(1, { duration: 200 });
  }, [focused]);

  const handleBlur = useCallback(() => {
    focused.value = withTiming(0, { duration: 200 });
  }, [focused]);

  const handleClear = useCallback(() => {
    onChangeText("");
    onClear?.();
    inputRef.current?.focus();
  }, [onChangeText, onClear]);

  return (
    <Animated.View
      className="mx-4 my-3 flex-row items-center rounded-xl border bg-white px-3 dark:bg-gray-800"
      style={[{ borderWidth: 1.5 }, animatedBorder]}
    >
      <Search size={18} color={iconColor} />
      <TextInput
        ref={inputRef}
        className="ms-2 flex-1 py-3 text-sm text-gray-900 dark:text-gray-100"
        placeholder={placeholder ?? t("products.searchPlaceholder")}
        placeholderTextColor={iconColor}
        value={value}
        onChangeText={onChangeText}
        onFocus={handleFocus}
        onBlur={handleBlur}
        returnKeyType="search"
        autoCorrect={false}
        autoCapitalize="none"
        autoFocus={autoFocus}
        clearButtonMode="never"
      />
      {value.length > 0 && (
        <Pressable onPress={handleClear} hitSlop={8}>
          <View className="rounded-full bg-gray-200 p-1 dark:bg-gray-600">
            <X size={12} color={iconColor} />
          </View>
        </Pressable>
      )}
    </Animated.View>
  );
}
