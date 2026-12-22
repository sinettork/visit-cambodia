import { defineConfig } from "astro/config";
import vercel from "@astrojs/vercel";
import { preparePhotos } from "./scripts/responsive-photos.mjs";

export default defineConfig({
  output: "server",
  adapter: vercel(),
  integrations: [{
    name: "responsive-photos",
    hooks: {
      "astro:config:setup": async ({ config, updateConfig }) => {
        const photos = await preparePhotos(config.publicDir);
        updateConfig({ vite: { define: { __TRAVEL_PHOTOS__: JSON.stringify(photos) } } });
      },
    },
  }],
});
