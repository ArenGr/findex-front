/**
 * One call sets every signal a public page owes a search engine.
 *
 * Scattered across pages, these get forgotten one at a time: the old site set
 * a title on most pages, a description on some, a canonical on none, and Open
 * Graph nowhere. Making it a single call means a page either does all of it or
 * visibly does not.
 */
export function useFindexSeo(options: {
  title: string;
  description: string;
  /** Path without a locale prefix, e.g. '/rates/usd'. */
  path: string;
  image?: string;
  /** Private or duplicated pages. Defaults to indexable. */
  noindex?: boolean;
  type?: "website" | "article";
  /**
   * Force the canonical to one locale, for content that exists in a single
   * language whatever prefix it is reached under.
   *
   * An article is written once, in one language, but every locale prefix
   * serves it - so /hy/articles/x, /en/articles/x and /ru/articles/x are the
   * same words three times. Pointing all three at the language it was actually
   * written in is the difference between one page and two duplicates.
   */
  canonicalLocale?: string;
  /**
   * Suppress the hreflang set for content with no translations. Claiming an
   * English alternate for an article that only exists in Armenian tells a
   * crawler to expect a translation it will never find.
   */
  alternates?: boolean;
}) {
  const config = useRuntimeConfig();
  const { locale, locales } = useI18n();
  const site = config.public.siteUrl;

  const url = `${site}/${locale.value}${options.path}`;
  const canonical = `${site}/${options.canonicalLocale ?? locale.value}${options.path}`;
  const image = options.image ?? `${site}/og-default.png`;

  useSeoMeta({
    title: options.title,
    description: options.description,
    ogTitle: options.title,
    ogDescription: options.description,
    ogType: options.type ?? "website",
    ogUrl: url,
    ogImage: image,
    ogSiteName: "Findex",
    twitterCard: "summary_large_image",
    twitterTitle: options.title,
    twitterDescription: options.description,
    twitterImage: image,
    robots: options.noindex ? "noindex, nofollow" : "index, follow",
  });

  useHead({
    link: [
      /*
       * Canonical. Usually self-referencing - the rate pages take filter
       * parameters and every combination is a distinct URL a crawler can
       * reach, so without this they compete with each other for the same
       * content. Single-language content points every prefix at its own
       * language instead; see canonicalLocale.
       */
      { rel: "canonical", href: canonical },

      // Reproduces what the old layout built by hand, including x-default.
      ...(options.alternates === false
        ? []
        : [
          ...locales.value.map((l) => ({
            rel: "alternate",
            hreflang: typeof l === "string" ? l : (l.language ?? l.code),
            href: `${site}/${typeof l === "string" ? l : l.code}${options.path}`,
          })),
          {
            rel: "alternate",
            hreflang: "x-default",
            href: `${site}/hy${options.path}`,
          },
        ]),
    ],
  });
}

/**
 * Structured data. Rendered as a real script tag in the server response, which
 * is the only place it counts.
 */
export function useJsonLd(schema: Record<string, unknown>) {
  useHead({
    script: [
      {
        type: "application/ld+json",
        innerHTML: JSON.stringify(schema),
      },
    ],
  });
}
