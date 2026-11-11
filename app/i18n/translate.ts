import i18n from "./index";

/** Storefront-compatible shim: translate a "ns:key" for the given locale. */
export function translateForLocale(locale: string, key: string, options?: Record<string, string>): string {
  return i18n.t(key, { ...options, lng: locale });
}
