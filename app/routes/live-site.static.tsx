import { redirect, type ClientLoaderFunctionArgs } from "react-router";

const SITE_ORIGIN = "https://hepticaret.com";

/** Static demo: storefront links (sign-up, panel…) leave the demo for the live site. */
// Generic args: this route exists only in demo builds, so typegen does not always emit its +types.
export function clientLoader({ params, request }: ClientLoaderFunctionArgs) {
  const { search } = new URL(request.url);
  return redirect(`${SITE_ORIGIN}/${params["*"] ?? ""}${search}`);
}

export function HydrateFallback() {
  return null;
}

export default function LiveSite() {
  return null;
}
