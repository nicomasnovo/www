// @ts-check
import { defineConfig } from 'astro/config'
import cloudflare from '@astrojs/cloudflare'
import vue from '@astrojs/vue'

// https://astro.build/config
export default defineConfig({
  output: 'server',
  // HTML/CSS/JS compression is handled by Cloudflare at the edge (Brotli/gzip),
  // and images are optimised by `astro:assets`.
  integrations: [vue()],
  adapter: cloudflare({
    platformProxy: {
      enabled: true
    }
  }),
  vite: {
    css: {
      postcss: './postcss.config.js'
    }
  }
})