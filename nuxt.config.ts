import tailwindcss from "@tailwindcss/vite";

export default defineNuxtConfig({
  compatibilityDate: "2025-07-15",
  devtools: { enabled: true },

  modules: ["@nuxtjs/i18n", "@nuxt/icon"],

  css: ["~/assets/css/main.css"],

  components: [{ path: "~/components", pathPrefix: false }],

  vite: {
    plugins: [tailwindcss()],
  },

  typescript: {
    strict: true,
    typeCheck: false,
  },

  runtimeConfig: {
    apiBaseUrl: "",
    public: {
      apiBaseUrl: "http://localhost:8000/api/v1",
      siteUrl: "http://localhost:3000",
    },
  },

  routeRules: {
    "/**/about": { prerender: true },
    "/**/faq": { prerender: true },
    "/**/terms": { prerender: true },
    "/**/privacy": { prerender: true },
    "/**/cookies": { prerender: true },

    "/**/rates/**": { isr: 300 },

    "/**/alerts/**": { robots: false },
    "/**/account/**": { robots: false },
    "/**/login": { robots: false },
    "/**/register": { robots: false },
    "/**/verify-email": { robots: false },
  },

  i18n: {
    locales: [
      { code: "hy", language: "hy-AM", name: "Հայերեն", file: "hy.json" },
      { code: "en", language: "en-US", name: "English", file: "en.json" },
      { code: "ru", language: "ru-RU", name: "Русский", file: "ru.json" },
    ],
    defaultLocale: "hy",
    strategy: "prefix",
    detectBrowserLanguage: {
      useCookie: true,
      cookieKey: "findex_locale",
      redirectOn: "root",
    },
    bundle: { optimizeTranslationDirective: false },
  },
});
