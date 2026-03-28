import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { useColorScheme } from "nativewind";

import { ProductListScreen } from "@/features/products/screens/ProductListScreen";
import { ProductDetailScreen } from "@/features/products/screens/ProductDetailScreen";
import type { ProductsStackParamList } from "@/types/navigation.types";

const Stack = createNativeStackNavigator<ProductsStackParamList>();

export function ProductsNavigator(): React.JSX.Element {
  const { colorScheme } = useColorScheme();
  const isDark = colorScheme === "dark";

  const headerBg  = isDark ? "#111827" : "#ffffff";
  const headerFg  = isDark ? "#ffffff" : "#111827";

  return (
    <Stack.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: headerBg },
        headerTitleStyle: { color: headerFg, fontWeight: "700", fontSize: 20 },
        headerTintColor: headerFg,
        headerTitleAlign: "left",
        headerShadowVisible: false,
        animation: "slide_from_right",
      }}
    >
      <Stack.Screen
        name="ProductList"
        component={ProductListScreen}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="ProductDetail"
        component={ProductDetailScreen}
        options={{
          headerShown: false,   // detail uses its own floating buttons
        }}
      />
    </Stack.Navigator>
  );
}
