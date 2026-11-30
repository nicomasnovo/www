// @ts-check
import { defineConfig } from 'astro/config'
import vue from '@astrojs/vue'
import tailwindcss from '@tailwindcss/vite'
import sitemap from '@astrojs/sitemap'

// https://astro.build/config
export default defineConfig({
  // A plain static site: every page is built from JSON checked into the repo
  // and Cloudflare Pages serves `dist/` as-is. There is deliberately no
  // adapter: `@astrojs/cloudflare` builds a Worker (`dist/client` +
  // `dist/server`), which Pages does not serve, so the root returned 404.
  output: 'static',
  site: 'https://nicomasnovo.com',
  // HTML/CSS/JS compression is handled by Cloudflare at the edge (Brotli/gzip),
  // and images are optimised at build time by `astro:assets` with sharp.
  integrations: [
    vue(),
    sitemap({
      // Keep in sync with the `Disallow` entries in `public/robots.txt`.
      filter: (page) => !/\/(404|magic-8-ball|space)\/?$/.test(page)
    })
  ],
  vite: {
    // Tailwind CSS 4 is configured from `src/styles/global.css` (`@theme`),
    // so the Vite plugin replaces the whole PostCSS pipeline.
    plugins: [tailwindcss()]
  }
})
