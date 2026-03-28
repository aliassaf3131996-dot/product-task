import React, { useCallback } from "react";
import { Text, View } from "react-native";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withSequence,
} from "react-native-reanimated";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { ShoppingBag, Heart, Settings } from "lucide-react-native";
import type { LucideIcon } from "lucide-react-native";
import { useTranslation } from "react-i18next";
import { useColorScheme } from "nativewind";

import { ProductsNavigator } from "@/navigation/ProductsNavigator";
import { FavoritesNavigator } from "@/navigation/FavoritesNavigator";
import { SettingsScreen } from "@/features/settings/screens/SettingsScreen";
import { theme } from "@/config/theme";
import { useFavoritesStore } from "@/stores/favorites.store";
import type { MainTabParamList } from "@/types/navigation.types";

const Tab = createBottomTabNavigator<MainTabParamList>();

const SPRING_CONFIG = { damping: 10, stiffness: 300 };
const BADGE_SPRING  = { damping: 4,  stiffness: 500 };

type IconProps = { focused: boolean; color: string; size: number };

// ── Generic animated tab icon ──────────────────────────────────
function makeAnimatedIcon(Icon: LucideIcon) {
  return function AnimatedTabIcon({ focused, color }: IconProps): React.JSX.Element {
    const scale = useSharedValue(1);
    const animatedStyle = useAnimatedStyle(() => ({
      transform: [{ scale: scale.value }],
    }));
    React.useEffect(() => {
      scale.value = withSpring(focused ? 1.2 : 1, SPRING_CONFIG);
    }, [focused, scale]);
    return (
      <Animated.View style={animatedStyle}>
        <Icon size={22} color={color} fill={focused ? color : "transparent"} />
      </Animated.View>
    );
  };
}

// ── Custom favorites icon with animated badge ──────────────────
interface FavoritesIconProps extends IconProps {
  count: number;
  tabBg: string;
}

function FavoritesTabIcon({ focused, color, count, tabBg }: FavoritesIconProps): React.JSX.Element {
  const iconScale  = useSharedValue(1);
  const badgeScale = useSharedValue(count > 0 ? 1 : 0);

  const iconStyle = useAnimatedStyle(() => ({
    transform: [{ scale: iconScale.value }],
  }));

  const badgeStyle = useAnimatedStyle(() => ({
    transform: [{ scale: badgeScale.value }],
  }));

  React.useEffect(() => {
    iconScale.value = withSpring(focused ? 1.2 : 1, SPRING_CONFIG);
  }, [focused, iconScale]);

  // Spring-pop when count increases, spring-out when it hits 0
  React.useEffect(() => {
    if (count > 0) {
      badgeScale.value = withSequence(
        withSpring(1.45, BADGE_SPRING),
        withSpring(1,    SPRING_CONFIG),
      );
    } else {
      badgeScale.value = withSpring(0, SPRING_CONFIG);
    }
  }, [count, badgeScale]);

  return (
    <View style={{ width: 30, height: 28, alignItems: "center", justifyContent: "center" }}>
      <Animated.View style={iconStyle}>
        <Heart size={22} color={color} fill={focused ? color : "transparent"} />
      </Animated.View>

      {/* Custom badge — rendered even at scale 0 so the spring-out animates cleanly */}
      <Animated.View
        style={[
          badgeStyle,
          {
            position: "absolute",
            top: -4,
            right: -8,
            backgroundColor: "#ef4444",
            borderRadius: 10,
            minWidth: 17,
            height: 17,
            alignItems: "center",
            justifyContent: "center",
            paddingHorizontal: 3,
            borderWidth: 2,
            borderColor: tabBg,
          },
        ]}
      >
        <Text
          style={{
            color: "#fff",
            fontSize: 9,
            fontWeight: "700",
            lineHeight: 11,
            includeFontPadding: false,
          }}
        >
          {count > 99 ? "99+" : String(count)}
        </Text>
      </Animated.View>
    </View>
  );
}

const ProductsIcon = makeAnimatedIcon(ShoppingBag);
const SettingsIcon = makeAnimatedIcon(Settings);

export function MainNavigator(): React.JSX.Element {
  const { t } = useTranslation();
  const { colorScheme } = useColorScheme();
  const isDark = colorScheme === "dark";

  // Selecting a primitive (number) — Zustand uses Object.is, so no spurious re-renders
  const favoritesCount = useFavoritesStore((s) => Object.keys(s.items).length);

  const headerBg    = isDark ? "#111827" : "#ffffff";
  const headerFg    = isDark ? "#ffffff" : "#111827";
  const borderColor = isDark ? theme.colors.gray[800] : theme.colors.gray[200];
  const tabBg       = isDark ? "#111827" : "#ffffff";

  const renderProductsIcon  = useCallback((p: IconProps) => <ProductsIcon {...p} />, []);
  const renderFavoritesIcon = useCallback(
    (p: IconProps) => <FavoritesTabIcon {...p} count={favoritesCount} tabBg={tabBg} />,
    [favoritesCount, tabBg],
  );
  const renderSettingsIcon = useCallback((p: IconProps) => <SettingsIcon {...p} />, []);

  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: theme.colors.primary[500],
        tabBarInactiveTintColor: theme.colors.gray[400],
        tabBarHideOnKeyboard: true,
        tabBarStyle: {
          backgroundColor: headerBg,
          borderTopWidth: 1,
          borderTopColor: borderColor,
          elevation: 0,
          shadowOpacity: 0,
        },
        tabBarLabelStyle: { fontSize: 11, fontWeight: "500", marginBottom: 2 },
      }}
    >
      <Tab.Screen
        name="ProductsTab"
        component={ProductsNavigator}
        options={{
          tabBarLabel: t("tabs.products"),
          tabBarIcon: renderProductsIcon,
          tabBarAccessibilityLabel: t("tabs.products"),
        }}
      />
      <Tab.Screen
        name="FavoritesTab"
        component={FavoritesNavigator}
        options={{
          tabBarLabel: t("tabs.favorites"),
          tabBarIcon: renderFavoritesIcon,
          tabBarAccessibilityLabel: t("tabs.favorites"),
          // No tabBarBadge — handled by the custom icon above
        }}
      />
      <Tab.Screen
        name="SettingsTab"
        component={SettingsScreen}
        options={{
          tabBarLabel: t("tabs.settings"),
          tabBarIcon: renderSettingsIcon,
          tabBarAccessibilityLabel: t("tabs.settings"),
          headerShown: true,
          headerStyle: { backgroundColor: headerBg },
          headerTintColor: headerFg,
          headerTitleStyle: { color: headerFg, fontWeight: "700", fontSize: 20 },
          headerTitleAlign: "left",
          headerShadowVisible: false,
          title: t("settings.title"),
        }}
      />
    </Tab.Navigator>
  );
}
