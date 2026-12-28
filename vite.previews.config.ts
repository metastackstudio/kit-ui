import { fileURLToPath } from "node:url";
import { svelte } from "@sveltejs/vite-plugin-svelte";
import { defineConfig } from "vite-plus";

// The previews client bundle: stable previews.js entry, one previews.css and
// per-component lazy chunks under docs/assets/previews. Client previews build
// first, then (later) SSR previews, then Zensical copies these static assets
// into the docs site.
const base = process.env["KIT_UI_PREVIEWS_BASE"] ?? "/docs/assets/previews/";

export default defineConfig({
  base,
  publicDir: false,
  plugins: [svelte()],
  build: {
    outDir: fileURLToPath(new URL("docs/assets/previews", import.meta.url)),
    emptyOutDir: true,
    // Embed fonts in previews.css, like the demo gallery build.
    assetsInlineLimit: (file) => (file.endsWith(".woff2") ? true : undefined),
    cssCodeSplit: false,
    rolldownOptions: {
      input: fileURLToPath(new URL("src/previews/main.ts", import.meta.url)),
      output: {
        entryFileNames: "previews.js",
        chunkFileNames: "chunks/[name]-[hash].js",
        assetFileNames: (assetInfo) => {
          const name = assetInfo.names?.[0] ?? assetInfo.name ?? "";
          return name.endsWith(".css") ? "previews.css" : "assets/[name]-[hash][extname]";
        },
      },
    },
  },
});
