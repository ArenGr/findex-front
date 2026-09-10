/**
  * Font preloads for the current locale. A face discovered only when the
  * browser reaches the heading is too late for the first frame.
  */

/** The two weights font-heading is used at. */
const MONTSERRAT_WEIGHTS = [600, 700] as const

/** Script subsets on top of Latin. Armenian is 400 only - there is no bold. */
const SCRIPTS_FOR_LOCALE: Record<string, Array<[number, string]>> = {
  hy: [[400, 'armenian']],
  ru: [[400, 'cyrillic'], [700, 'cyrillic']],
  en: [],
}

export function useFontPreloads() {
  const { locale } = useI18n()

  useHead(() => {
    const files = [
      // The wordmark. Allerta Stencil is font-display: optional and sits in
      // the header, so it either makes the first frame or is never seen.
      '/fonts/vendor/allerta-stencil-latin-400-normal.woff2',

      // Latin is needed in every locale: digits, currency codes and bank
      // names appear on every page whatever it is written in.
      '/fonts/subset/freesans-400-latin.woff2',
      '/fonts/subset/freesans-700-latin.woff2',
      ...(SCRIPTS_FOR_LOCALE[locale.value] ?? []).map(
        ([weight, script]) => `/fonts/subset/freesans-${weight}-${script}.woff2`,
      ),

      ...MONTSERRAT_WEIGHTS.map((weight) => `/fonts/vendor/montserrat-latin-${weight}-normal.woff2`),
      ...(locale.value === 'ru'
        ? MONTSERRAT_WEIGHTS.map((weight) => `/fonts/vendor/montserrat-cyrillic-${weight}-normal.woff2`)
        : []),
    ]

    return {
      link: files.map((href) => ({
        rel: 'preload',
        as: 'font',
        type: 'font/woff2',
        // Fonts are fetched in CORS mode whatever the origin, so a preload
        // without this is a second, uncredited request rather than a hit.
        crossorigin: 'anonymous',
        href,
      })),
    }
  })
}
