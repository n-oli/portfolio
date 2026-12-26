// @ts-check
import { defineConfig } from "astro/config";
import { unified } from "@astrojs/markdown-remark";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";

// https://astro.build/config
export default defineConfig({
  markdown: {
    // Lets blog posts use LaTeX: $inline$ and $$display$$
    processor: unified({ remarkPlugins: [remarkMath], rehypePlugins: [rehypeKatex] }),
    // Both themes are written into the page; src/styles/global.css picks one
    shikiConfig: {
      themes: { light: "github-light-high-contrast", dark: "github-dark-default" },
      defaultColor: false,
    },
  },
  vite: {
    build: {
      // Put the home page's Game of Life script straight into the HTML. It is only used there, and
      // this way the name can start assembling before the first paint. Everything else is as usual.
      assetsInlineLimit: (file) => (file.includes("NameBoard") ? true : undefined),
    },
    server: {
      // The project lives on the Windows drive but runs inside WSL, where normal file
      // watching misses changes. Polling makes `npm run dev` pick up edits reliably.
      watch: { usePolling: true, interval: 400 },
    },
  },
});
