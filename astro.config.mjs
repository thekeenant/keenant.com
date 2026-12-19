import { defineConfig } from "astro/config";
import tailwind from "@astrojs/tailwind";
import mdx from "@astrojs/mdx";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";
import path from "path";
import { fileURLToPath } from "url";
const srcDir = fileURLToPath(new URL("./src", import.meta.url));

// https://astro.build/config
export default defineConfig({
  output: "static",
  // The About page moved onto the home page.
  redirects: { "/about": "/" },
  site: "https://keenant.com",
  base: process.env.BASE_PATH || "/",
  server: {
    host: "0.0.0.0",
  },
  integrations: [
    tailwind(),
    mdx({
      syntaxHighlight: "shiki",
      shikiConfig: {
        theme: "github-dark-dimmed",
      },
      remarkPlugins: [remarkMath],
      rehypePlugins: [rehypeKatex],
    }),
  ],
  markdown: {
    syntaxHighlight: "shiki",
    shikiConfig: {
      theme: "github-dark-dimmed",
    },
    remarkPlugins: [remarkMath],
    rehypePlugins: [rehypeKatex],
  },
  vite: {
    // Let the dev server answer on the tailnet (tailscale serve) too.
    server: { allowedHosts: [".ts.net"] },
    resolve: {
      alias: {
        "@lib": path.resolve(srcDir, "lib"),
      },
    },
  },
});
