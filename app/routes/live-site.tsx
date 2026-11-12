import { redirect, type LoaderFunctionArgs } from "react-router";

const SITE_ORIGIN = "https://hepticaret.com";

/** Guide pages link to storefront pages (sign-up, panel…); in the preview those go to the live site. */
// Generic args: this route is left out of demo builds, so typegen does not always emit its +types.
export function loader({ request }: LoaderFunctionArgs) {
  const url = new URL(request.url);
  return redirect(`${SITE_ORIGIN}${url.pathname}${url.search}`);
}
