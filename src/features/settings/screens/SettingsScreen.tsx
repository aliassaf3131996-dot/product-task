import React from "react";
import { View, TouchableOpacity, I18nManager } from "react-native";
import { useTranslation } from "react-i18next";
import RNRestart from "react-native-restart";

import { ScreenWrapper } from "@/components/ui/ScreenWrapper";
import { AppText } from "@/components/ui/AppText";
import { useUIStore } from "@/stores/ui.store";
import { storage } from "@/utils/storage";
import { env } from "@/config/env";
import { STORAGE_KEYS } from "@/constants";

type Theme = "light" | "dark" | "system";

const LANGUAGES = [
  { code: "en", label: "English" },
  { code: "ar", label: "العربية" },
] as const;

export function SettingsScreen(): React.JSX.Element {
  const { t, i18n } = useTranslation();
  const theme = useUIStore((s) => s.theme);
  const setTheme = useUIStore((s) => s.setTheme);

  const themeOptions: { value: Theme; label: string; icon: string }[] = [
    { value: "light", label: t("theme.light"), icon: "☀️" },
    { value: "dark", label: t("theme.dark"), icon: "🌙" },
    { value: "system", label: t("theme.system"), icon: "📱" },
  ];

  const handleLanguageChange = (lang: string) => {
    if (lang === i18n.language) return;
    i18n.changeLanguage(lang);
    storage.setString(STORAGE_KEYS.LANGUAGE, lang);
    const isRTL = lang === "ar";
    if (I18nManager.isRTL !== isRTL) {
      I18nManager.allowRTL(isRTL);
      I18nManager.forceRTL(isRTL);
      RNRestart.restart();
    }
  };

  return (
    <ScreenWrapper bg="muted" edges={["bottom"]} keyboardAvoiding={false}>
      <View className="flex-1 px-4 pt-4">
        {/* Theme Section */}
        <View className="rounded-xl bg-white dark:bg-gray-800">
          <AppText className="px-4 pt-4 text-sm font-semibold uppercase text-gray-500 dark:text-gray-400">
            {t("settings.appearance")}
          </AppText>
          <View className="flex-row gap-2 p-4">
            {themeOptions.map(({ value, label, icon }) => (
              <TouchableOpacity
                key={value}
                onPress={() => setTheme(value)}
                className={`flex-1 items-center rounded-lg border p-3 ${
                  theme === value
                    ? "border-primary-500 bg-primary-50 dark:bg-primary-500/20"
                    : "border-gray-200 dark:border-gray-700"
                }`}
                activeOpacity={0.7}
                accessibilityRole="button"
                accessibilityLabel={`${label} theme`}
                accessibilityState={{ selected: theme === value }}
              >
                <AppText className="text-lg">{icon}</AppText>
                <AppText
                  className={`mt-1 text-xs font-medium ${
                    theme === value
                      ? "text-primary-500"
                      : "text-gray-600 dark:text-gray-400"
                  }`}
                >
                  {label}
                </AppText>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Language Section */}
        <View className="mt-4 rounded-xl bg-white dark:bg-gray-800">
          <AppText className="px-4 pt-4 text-sm font-semibold uppercase text-gray-500 dark:text-gray-400">
            {t("settings.language")}
          </AppText>
          <View className="flex-row gap-2 p-4">
            {LANGUAGES.map(({ code, label }) => (
              <TouchableOpacity
                key={code}
                onPress={() => handleLanguageChange(code)}
                className={`flex-1 items-center rounded-lg border p-3 ${
                  i18n.language === code
                    ? "border-primary-500 bg-primary-50 dark:bg-primary-500/20"
                    : "border-gray-200 dark:border-gray-700"
                }`}
                activeOpacity={0.7}
                accessibilityRole="button"
                accessibilityState={{ selected: i18n.language === code }}
              >
                <AppText
                  className={`text-sm font-medium ${
                    i18n.language === code
                      ? "text-primary-500"
                      : "text-gray-600 dark:text-gray-400"
                  }`}
                >
                  {label}
                </AppText>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <AppText align="text-center" className="mt-8 text-sm text-gray-400">
          {env.APP_NAME} v{env.APP_VERSION}
        </AppText>
      </View>
    </ScreenWrapper>
  );
}
