// @ts-check
import { defineConfig } from 'astro/config'
import cloudflare from '@astrojs/cloudflare'
import vue from '@astrojs/vue'
import tailwindcss from '@tailwindcss/vite'
import sitemap from '@astrojs/sitemap'

// https://astro.build/config
export default defineConfig({
  // Every page is built from JSON checked into the repo, so pages are
  // prerendered. Only `src/pages/api/*` opts out via `export const prerender = false`,
  // because those endpoints read query parameters.
  output: 'static',
  site: 'https://nicomasnovo.com',
  // HTML/CSS/JS compression is handled by Cloudflare at the edge (Brotli/gzip),
  // and images are optimised by `astro:assets`.
  integrations: [
    vue(),
    sitemap({
      // Keep in sync with the `Disallow` entries in `public/robots.txt`.
      filter: (page) => !/\/(404|magic-8-ball|space)\/?$/.test(page)
    })
  ],
  adapter: cloudflare({
    // Transform images at build time with sharp and serve them as static
    // assets, instead of the default `cloudflare-binding` (billable Cloudflare
    // Images transformations on every request). `false` would not mean "use
    // sharp": the adapter falls back to `passthrough` and ships the originals.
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
