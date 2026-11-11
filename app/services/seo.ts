import type { MetaDescriptor } from "react-router";
import { LOCALE } from "~/i18n";

const SITE_ORIGIN = "https://hepticaret.com";

type MetaOptions = { canonicalPath: string; robots: string; includeOpenGraphUrl?: boolean };

/** Storefront-compatible shim; the storefront version also handles locales and hreflang. */
export function composePageMeta(_args: unknown, descriptors: MetaDescriptor[], options: MetaOptions): MetaDescriptor[] {
  const url = `${SITE_ORIGIN}${options.canonicalPath}`;
  return [
    ...descriptors,
    { name: "robots", content: options.robots },
    { tagName: "link", rel: "canonical", href: url },
    ...(options.includeOpenGraphUrl ? [{ property: "og:url", content: url }] : []),
  ];
}

export function getMetaLocale(_args: unknown): string {
  return LOCALE;
}
