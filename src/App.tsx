import React, { useEffect } from "react";
import { I18nManager, StatusBar } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { QueryClientProvider } from "@tanstack/react-query";
import { NavigationContainer } from "@react-navigation/native";
import { useColorScheme } from "nativewind";
import { useTranslation } from "react-i18next";
import BootSplash from "react-native-bootsplash";

import "@/lib/i18n";
import { ErrorBoundary } from "@/components/feedback/ErrorBoundary";
import { MainNavigator } from "@/navigation/MainNavigator";
import { queryClient } from "@/config/query-client";
import { useUIStore } from "@/stores/ui.store";
import { ToastProvider } from "@/components/feedback/ToastProvider";
import { OfflineBanner } from "@/components/feedback/OfflineBanner";
import { linking } from "@/navigation/linking";

import "./styles/global.css";

export default function App(): React.JSX.Element {
  const resolvedTheme = useUIStore((s) => s.resolvedTheme);
  const { setColorScheme } = useColorScheme();
  const { i18n } = useTranslation();

  useEffect(() => {
    setColorScheme(resolvedTheme);
  }, [resolvedTheme, setColorScheme]);

  useEffect(() => {
    const isRTL = i18n.language === "ar";
    if (I18nManager.isRTL !== isRTL) {
      I18nManager.forceRTL(isRTL);
      I18nManager.allowRTL(isRTL);
    }
  }, [i18n.language]);

  useEffect(() => {
    BootSplash.hide({ fade: true });
  }, []);

  return (
    <ErrorBoundary>
      <GestureHandlerRootView
        style={{ flex: 1, direction: i18n.dir() === "rtl" ? "rtl" : "ltr" }}
      >
        <SafeAreaProvider>
          <QueryClientProvider client={queryClient}>
            <NavigationContainer linking={linking}>
              <ToastProvider>
                <StatusBar
                  barStyle={resolvedTheme === "dark" ? "light-content" : "dark-content"}
                  backgroundColor={resolvedTheme === "dark" ? "#111827" : "#ffffff"}
                />
                <OfflineBanner />
                <MainNavigator />
              </ToastProvider>
            </NavigationContainer>
          </QueryClientProvider>
        </SafeAreaProvider>
      </GestureHandlerRootView>
    </ErrorBoundary>
  );
}
