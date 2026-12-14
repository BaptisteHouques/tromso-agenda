import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { mkdir, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { favicons } from 'favicons'

const icon = readFileSync(new URL('./public/favicon.svg', import.meta.url))
const version = createHash('sha256').update(icon).digest('hex').slice(0, 12)
const site = process.env.DEPLOY_PRIME_URL || process.env.URL || 'https://tromso-agenda.netlify.app'
const preview = new URL(`/android-chrome-512x512.png?v=${version}`, site).href

export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: false },
  telemetry: false,
  modules: ['@nuxtjs/i18n'],
  watch: ['public/favicon.svg'],
  hooks: {
    async 'nitro:config'(config) {
      // Serve conventional fallback paths without committing copies of the SVG.
      const dir = fileURLToPath(new URL('./.nuxt/icons/', import.meta.url))
      const { images } = await favicons(icon, {
        icons: {
          favicons: ['favicon.ico'],
          appleIcon: ['apple-touch-icon.png'],
          android: ['android-chrome-512x512.png'],
          appleStartup: false,
          windows: false,
          yandex: false,
        },
        output: { images: true, files: false, html: false },
      })
      await mkdir(dir, { recursive: true })
      await Promise.all(images.map(image => writeFile(join(dir, image.name), image.contents)))
      config.publicAssets ??= []
      config.publicAssets.push({ dir, baseURL: '/', maxAge: 0 })
    },
  },
  css: [
    '@fontsource-variable/dm-sans/index.css',
    '@fontsource-variable/instrument-sans/index.css',
    '~/assets/main.scss',
  ],
  i18n: {
    strategy: 'no_prefix',
    defaultLocale: 'en',
    detectBrowserLanguage: false,
    locales: [
      { code: 'en', language: 'en-GB', file: 'en.json' },
      { code: 'nb', language: 'nb-NO', file: 'nb.json' },
    ],
  },
  app: {
    head: {
      link: [
        { rel: 'icon', href: `/favicon.ico?v=${version}`, sizes: '16x16 32x32 48x48' },
        { rel: 'icon', href: `/favicon.svg?v=${version}`, sizes: 'any', type: 'image/svg+xml' },
        { rel: 'apple-touch-icon', href: `/apple-touch-icon.png?v=${version}`, sizes: '180x180' },
      ],
      meta: [
        { name: 'robots', content: 'noindex' },
        { property: 'og:type', content: 'website' },
        { property: 'og:url', content: new URL('/', site).href },
        { property: 'og:title', content: 'What’s on in Tromsø?' },
        { property: 'og:description', content: 'Explore a day or a week of local events in this independent calendar demo.' },
        { property: 'og:image', content: preview },
        { property: 'og:image:alt', content: 'Tromsø event calendar icon' },
        { name: 'twitter:card', content: 'summary' },
      ],
    },
  },
})
