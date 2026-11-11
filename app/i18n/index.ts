import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import common from "~/locales/tr-TR/common.json";

export const LOCALE = "tr-TR";

// Synchronous init so server render and hydration see the same strings.
if (!i18n.isInitialized) {
  void i18n.use(initReactI18next).init({
    lng: LOCALE,
    fallbackLng: LOCALE,
    resources: { [LOCALE]: { common } },
    defaultNS: "common",
    ns: ["common"],
    interpolation: { escapeValue: false },
    initAsync: false,
  });
}

export default i18n;
