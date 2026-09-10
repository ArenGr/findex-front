// https://nuxt.com/docs/api/configuration/nuxt-config
import tailwindcss from '@tailwindcss/vite'

export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: true },

  modules: ['@nuxtjs/i18n'],

  css: ['~/assets/css/main.css'],

  /**
   * Components are grouped into ui/, layout/, rates/ and so on for the benefit
   * of whoever is reading the directory, not to namespace the names. Without
   * this, Nuxt derives the component name from the path and <AppHeader /> has
   * to be written <LayoutAppHeader />, which puts the folder structure into
   * every template that uses it. The App/domain prefixes already keep the
   * names unique.
   */
  components: [{ path: '~/components', pathPrefix: false }],

  vite: {
    plugins: [tailwindcss()],
  },

  typescript: {
    strict: true,
    typeCheck: false,
  },

  runtimeConfig: {
    /**
     * Used by SSR only. Defaults to the public value, but can point somewhere
     * the browser cannot reach - an internal address, a container name - so
     * server-side fetches skip the public internet.
     */
    apiBaseUrl: '',
    public: {
      apiBaseUrl: 'http://localhost:8000/api/v1',
      siteUrl: 'http://localhost:3000',
    },
  },

  /**
   * SEO is the reason this application exists as a server-rendered app rather
   * than a single-page one, so the rendering mode of every route is decided
   * here rather than left to whatever a page happens to do.
   *
   * The old Blade site returned complete HTML on first byte for every public
   * page. That is the bar; a page that ships a skeleton and fills it in on the
   * client is a regression no amount of meta tags makes up for.
   */
  routeRules: {
    // Marketing and legal copy changes a few times a year. No reason to render
    // it per request.
    '/**/about': { prerender: true },
    '/**/faq': { prerender: true },
    '/**/terms': { prerender: true },
    '/**/privacy': { prerender: true },
    '/**/cookies': { prerender: true },

    // Rates change once a day. Rendered on the server, then held briefly so a
    // burst of traffic on a currency page does not become a burst of identical
    // queries.
    '/**/rates/**': { isr: 300 },

    // Anything scoped to one person is never cached and never indexed.
    '/**/alerts/**': { robots: false },
    '/**/account/**': { robots: false },
    '/**/login': { robots: false },
    '/**/register': { robots: false },
    '/**/verify-email': { robots: false },
  },

  i18n: {
    locales: [
      { code: 'hy', language: 'hy-AM', name: 'Հայերեն', file: 'hy.json' },
      { code: 'en', language: 'en-US', name: 'English', file: 'en.json' },
      { code: 'ru', language: 'ru-RU', name: 'Русский', file: 'ru.json' },
    ],
    defaultLocale: 'hy',
    /*
     * prefix, not prefix_except_default: the live site serves /hy/rates today,
     * not /rates. Dropping the prefix for Armenian would change the canonical
     * URL of every indexed Armenian page - the majority of the site's traffic -
     * for no benefit.
     */
    strategy: 'prefix',
    detectBrowserLanguage: {
      useCookie: true,
      cookieKey: 'findex_locale',
      redirectOn: 'root',
    },
    bundle: { optimizeTranslationDirective: false },
  },
})
