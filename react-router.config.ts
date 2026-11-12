import type { Config } from "@react-router/dev/config";
import { readFileSync } from "node:fs";

/**
 * DEMO_BASE builds a static copy for plain file hosting (e.g. DirectAdmin): every page is prerendered
 * to HTML and the app lives under that folder, e.g. DEMO_BASE=/hepticaret-rehber/. Without it the
 * preview runs with server rendering, as in the storefront.
 */
const demoBase = process.env.DEMO_BASE;
const topics: { slug: string }[] = JSON.parse(readFileSync("app/features/guide/content/topics.json", "utf8")).topics;

export default (demoBase
  ? { ssr: false, basename: demoBase, buildDirectory: "build-demo", prerender: ["/", "/rehber", ...topics.map((topic) => `/rehber/${topic.slug}`)] }
  : { ssr: true }) satisfies Config;
