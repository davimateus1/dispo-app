import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import * as Localization from "expo-localization";
import AsyncStorage from "@react-native-async-storage/async-storage";

import en from "../locales/en.json";
import pt from "../locales/pt.json";
import es from "../locales/es.json";

const resources = {
  en: { translation: en },
  pt: { translation: pt },
  es: { translation: es },
};

const LANGUAGE_STORAGE_KEY = "user_language";

const getDeviceLanguage = () => {
  try {
    const locale = Localization.getLocales()[0];
    const languageCode = locale?.languageCode || "pt";

    if (resources[languageCode as keyof typeof resources]) {
      return languageCode;
    }
  } catch (error) {
    console.warn("Error detecting device language:", error);
  }

  return "pt";
};

const getInitialLanguage = async () => {
  try {
    const savedLanguage = await AsyncStorage.getItem(LANGUAGE_STORAGE_KEY);
    if (savedLanguage && resources[savedLanguage as keyof typeof resources]) {
      return savedLanguage;
    }
  } catch (error) {
    console.warn("Error loading saved language:", error);
  }
  return getDeviceLanguage();
};

i18n.use(initReactI18next).init({
  resources,
  lng: getDeviceLanguage(),
  fallbackLng: "pt",
  compatibilityJSON: "v4",
  interpolation: {
    escapeValue: false,
  },
  react: {
    useSuspense: false,
  },
});

getInitialLanguage().then((language) => {
  if (language !== i18n.language) {
    i18n.changeLanguage(language);
  }
});

export const saveLanguagePreference = async (language: string) => {
  try {
    await AsyncStorage.setItem(LANGUAGE_STORAGE_KEY, language);
  } catch (error) {
    console.warn("Error saving language preference:", error);
  }
};

export default i18n;
