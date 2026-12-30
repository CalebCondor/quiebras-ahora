import { defineConfig } from "astro/config";
import tailwindcss from "@tailwindcss/vite";
import react from "@astrojs/react";
import { blogAdminApiPlugin } from "./src/lib/blog-admin-plugin.mjs";

export default defineConfig({
  integrations: [react()],
  vite: {
    resolve: {
      alias: {
        "@": "/src",
      },
    },
    plugins: [tailwindcss(), blogAdminApiPlugin()],
  },
});
