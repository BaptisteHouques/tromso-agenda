export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: false },
  telemetry: false,
  modules: ['@nuxtjs/i18n'],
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
      link: [{ rel: 'icon', href: '/favicon.svg', type: 'image/svg+xml' }],
      meta: [{ name: 'robots', content: 'noindex' }],
    },
  },
})
