import { index, route, type RouteConfig } from "@react-router/dev/routes";

const staticDemo = Boolean(process.env.DEMO_BASE);

export default [
  index(staticDemo ? "routes/home.static.tsx" : "routes/home.tsx"),
  route("rehber", "routes/guide-index.tsx"),
  // Same file path as in the storefront, so the module drops in unchanged.
  route("rehber/:slug", "features/guide/pages/guide-topic-page.tsx"),
  // Links to storefront pages (sign-up, panel…) go to the live site. A static demo has no server, so it redirects in the browser.
  route("*", staticDemo ? "routes/live-site.static.tsx" : "routes/live-site.tsx"),
] satisfies RouteConfig;
