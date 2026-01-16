import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import * as Localization from "expo-localization";

import en from "../locales/en.json";
import pt from "../locales/pt.json";
import es from "../locales/es.json";

const resources = {
  en: { translation: en },
  pt: { translation: pt },
  es: { translation: es },
};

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

export default i18n;
