import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import { I18nManager } from "react-native";
import { getLocales } from "react-native-localize";
import { storage } from "@/utils/storage";

import en from "@/locales/en.json";
import ar from "@/locales/ar.json";

const resources = {
  en: { translation: en },
  ar: { translation: ar },
};

const savedLang = storage.getString("language");
const deviceLanguage = getLocales()[0]?.languageCode ?? "en";
const lng = savedLang ?? deviceLanguage;

// Set RTL BEFORE React renders — this persists for native components
const isRTL = lng === "ar";
I18nManager.allowRTL(true);
if (I18nManager.isRTL !== isRTL) {
  I18nManager.forceRTL(isRTL);
}

i18n.use(initReactI18next).init({
  resources,
  lng,
  fallbackLng: "en",
  interpolation: { escapeValue: false },
});

export default i18n;
