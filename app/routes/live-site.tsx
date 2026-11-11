import { redirect } from "react-router";
import type { Route } from "./+types/live-site";

const SITE_ORIGIN = "https://hepticaret.com";

/** Guide pages link to storefront pages (sign-up, panel…); in the preview those go to the live site. */
export function loader({ request }: Route.LoaderArgs) {
  const url = new URL(request.url);
  return redirect(`${SITE_ORIGIN}${url.pathname}${url.search}`);
}
