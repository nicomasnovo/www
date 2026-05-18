// @ts-check
import { defineConfig } from 'astro/config'
import cloudflare from '@astrojs/cloudflare'
import compressor from 'astro-compressor'
import vue from '@astrojs/vue'

// https://astro.build/config
export default defineConfig({
  output: 'server',
  integrations: [
    vue(),
    compressor(),
    (await import('astro-compress')).default()
  ],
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