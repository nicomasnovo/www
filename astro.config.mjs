// @ts-check
import { defineConfig } from 'astro/config'
import cloudflare from '@astrojs/cloudflare'
import vue from '@astrojs/vue'
import tailwindcss from '@tailwindcss/vite'

// https://astro.build/config
export default defineConfig({
  // Every page is built from JSON checked into the repo, so pages are
  // prerendered. Only `src/pages/api/*` opts out via `export const prerender = false`,
  // because those endpoints read query parameters.
  output: 'static',
  // HTML/CSS/JS compression is handled by Cloudflare at the edge (Brotli/gzip),
  // and images are optimised by `astro:assets`.
  integrations: [vue()],
  adapter: cloudflare({
    // Transform images at build time with sharp and serve them as static
    // assets, instead of the default `cloudflare-binding` (billable Cloudflare
    // Images transformations on every request).
    imageService: 'compile',
    // sharp cannot run inside workerd, so prerender in Node.
    prerenderEnvironment: 'node'
  }),
  vite: {
    // Tailwind CSS 4 is configured from `src/styles/global.css` (`@theme`),
    // so the Vite plugin replaces the whole PostCSS pipeline.
    plugins: [tailwindcss()]
  }
})
