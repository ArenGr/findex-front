<script setup lang="ts">
import type { ArticleList, OrganizationDirectory, RateHighlights } from '~/types/api'

const { t, locale } = useI18n()

const { data: highlights } = await useApiData<RateHighlights>(
  'rate-highlights',
  '/rates/highlights',
)

/**
 * The four best-reviewed organizations, and the counts the trust band quotes.
 *
 * `rated=1` is what makes this a ranking rather than the first four rows of
 * the directory: without it an unreviewed organization with a null rating
 * sorts in among the reviewed ones.
 */
const { data: topRated } = await useApiData<OrganizationDirectory>(
  'home-top-rated',
  '/organizations',
  () => ({ rated: 1, per_page: 4 }),
)

// The directory's own total, so the figure in the trust band cannot drift from
// what the directory actually lists.
const { data: directory } = await useApiData<OrganizationDirectory>(
  'home-directory-total',
  '/organizations',
  () => ({ per_page: 1 }),
)

const { data: currencies } = await useApiData<{ data: unknown[] }>(
  'currencies',
  '/currencies',
)

// Four of the most recent articles in the reader's own language. An article is
// written in one language and never translated, so an English piece on the
// Armenian home page would be one nobody there can read.
const { data: news } = await useApiData<ArticleList>(
  'home-articles',
  '/articles',
  () => ({ language: locale.value, limit: 4 }),
)

useFindexSeo({
  title: t('home.title'),
  description: t('home.description'),
  path: '/',
})

/**
 * Findex itself, so a search result can show the site rather than just a page
 * from it. The old application had no Organization markup anywhere.
 */
const config = useRuntimeConfig()
useJsonLd({
  '@context': 'https://schema.org',
  '@type': 'Organization',
  name: 'Findex',
  url: config.public.siteUrl,
  description: t('home.description'),
})
</script>

<template>
  <div>
    <HeroCarousel />

    <ServicesGrid />

    <RatesHighlight
      v-if="highlights"
      :highlights="highlights.data"
      :intent="highlights.meta.intent"
    />

    <TrustSection
      :organizations="directory?.pagination.total ?? 0"
      :currencies="currencies?.data.length ?? 0"
    />

    <TopRatedOrganizations :organizations="topRated?.data ?? []" />

    <NewsSection :articles="news?.data ?? []" />
  </div>
</template>
