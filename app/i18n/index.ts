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
} else {
  // The dev server keeps the i18next singleton across edits; reload the strings so the server
  // does not render stale text that the browser then replaces (a visible flicker on reload).
  i18n.addResourceBundle(LOCALE, "common", common, true, true);
}

export default i18n;
