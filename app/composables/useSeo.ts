/**
 * One call sets every signal a public page owes a search engine.
 *
 * Scattered across pages, these get forgotten one at a time: the old site set
 * a title on most pages, a description on some, a canonical on none, and Open
 * Graph nowhere. Making it a single call means a page either does all of it or
 * visibly does not.
 */
export function useFindexSeo(options: {
  title: string
  description: string
  /** Path without a locale prefix, e.g. '/rates/usd'. */
  path: string
  image?: string
  /** Private or duplicated pages. Defaults to indexable. */
  noindex?: boolean
  type?: 'website' | 'article'
}) {
  const config = useRuntimeConfig()
  const { locale, locales } = useI18n()
  const site = config.public.siteUrl

  const url = `${site}/${locale.value}${options.path}`
  const image = options.image ?? `${site}/og-default.png`

  useSeoMeta({
    title: options.title,
    description: options.description,
    ogTitle: options.title,
    ogDescription: options.description,
    ogType: options.type ?? 'website',
    ogUrl: url,
    ogImage: image,
    ogSiteName: 'Findex',
    twitterCard: 'summary_large_image',
    twitterTitle: options.title,
    twitterDescription: options.description,
    twitterImage: image,
    robots: options.noindex ? 'noindex, nofollow' : 'index, follow',
  })

  useHead({
    link: [
      /*
       * Self-referencing canonical. The rate pages take filter parameters and
       * every combination is a distinct URL a crawler can reach; without this
       * they compete with each other for the same content.
       */
      { rel: 'canonical', href: url },

      // Reproduces what the old layout built by hand, including x-default.
      ...locales.value.map((l) => ({
        rel: 'alternate',
        hreflang: typeof l === 'string' ? l : l.language ?? l.code,
        href: `${site}/${typeof l === 'string' ? l : l.code}${options.path}`,
      })),
      { rel: 'alternate', hreflang: 'x-default', href: `${site}/hy${options.path}` },
    ],
  })
}

/**
 * Structured data. Rendered as a real script tag in the server response, which
 * is the only place it counts.
 */
export function useJsonLd(schema: Record<string, unknown>) {
  useHead({
    script: [
      {
        type: 'application/ld+json',
        innerHTML: JSON.stringify(schema),
      },
    ],
  })
}
