/**
 * The font files the current page needs before it can paint its text
 * correctly, as <link rel="preload"> entries in the server-rendered head.
 *
 * A face the browser only discovers when it reaches the heading is fetched too
 * late for the first frame, so every h1 painted in the fallback and then
 * visibly re-rendered once Montserrat landed. FreeSans is worse than that: it
 * is font-display: optional, so a late arrival is not swapped in at all and
 * the whole page view stays in the fallback face.
 *
 * Only the scripts the current locale can actually paint are listed. The old
 * application preloaded every subset of a weight and shipped Cyrillic to
 * English readers; picking per locale is the same set of files at a third of
 * the bytes.
 */

/**
 * Montserrat is preloaded at 600 and 700 - the two weights `font-heading` is
 * used at. 700 alone was not enough in the old application: `font-semibold`
 * headings are Montserrat 600 and they are everywhere.
 *
 * Armenian is deliberately absent: Montserrat has no Armenian glyphs, so
 * Armenian headings render from FreeSans instead, which is why that locale
 * preloads the Armenian FreeSans subset and no Montserrat beyond Latin.
 */
const MONTSERRAT_WEIGHTS = [600, 700] as const

/**
 * The FreeSans script subsets a locale needs on top of Latin, per weight.
 *
 * Armenian is 400 only: public/fonts/subset has no 700 for it, because the
 * source font has no Armenian bold to subset. Preloading a file that does not
 * exist costs a 404 on every page view, which is what the old application's
 * file_exists() guard was there to prevent.
 */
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
