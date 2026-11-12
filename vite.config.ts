import { reactRouter } from "@react-router/dev/vite";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "vite";
import tsconfigPaths from "vite-tsconfig-paths";

export default defineConfig({
  // Static demo builds live in a subfolder; see react-router.config.ts.
  base: process.env.DEMO_BASE ?? "/",
  plugins: [tailwindcss(), reactRouter(), tsconfigPaths()],
});
