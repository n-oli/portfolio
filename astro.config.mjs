// @ts-check
import { defineConfig } from "astro/config";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";

// https://astro.build/config
export default defineConfig({
  markdown: {
    // Lets blog posts use LaTeX: $inline$ and $$display$$
    remarkPlugins: [remarkMath],
    rehypePlugins: [rehypeKatex],
    shikiConfig: { theme: "vesper" },
  },
  vite: {
    server: {
      // The project lives on the Windows drive but runs inside WSL, where normal file
      // watching misses changes. Polling makes `npm run dev` pick up edits reliably.
      watch: { usePolling: true, interval: 400 },
    },
  },
});
