import { defineConfig } from "astro/config";
import vercel from "@astrojs/vercel";
import { preparePhotos } from "./scripts/responsive-photos.mjs";
import { siteOrigin } from "./src/lib/site.ts";

export default defineConfig({
  site: siteOrigin,
  output: "server",
  adapter: vercel(),
  // Inline the small per-page styles. The larger shared stylesheet stays cacheable.
  vite: { build: { assetsInlineLimit: 8192 } },
  integrations: [{
    name: "responsive-photos",
    hooks: {
      "astro:config:setup": async ({ config, updateConfig }) => {
        const { photos, cards } = await preparePhotos(config.publicDir);
        updateConfig({ vite: { define: {
          __TRAVEL_PHOTOS__: JSON.stringify(photos),
          __CARD_PHOTOS__: JSON.stringify(cards),
        } } });
      },
    },
  }],
});
