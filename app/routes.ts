import { index, route, type RouteConfig } from "@react-router/dev/routes";

export default [
  index("routes/home.tsx"),
  route("rehber", "routes/guide-index.tsx"),
  // Same file path as in the storefront, so the module drops in unchanged.
  route("rehber/:slug", "features/guide/pages/guide-topic-page.tsx"),
  route("*", "routes/live-site.tsx"),
] satisfies RouteConfig;
