<script setup lang="ts">
import type { ArticleList, RateHighlights } from '~/types/api'

const { t, locale } = useI18n()
const localePath = useLocalePath()

const { data: highlights } = await useApiData<RateHighlights>(
  'rate-highlights',
  '/rates/highlights',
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
    <section class="border-b border-border-subtle bg-surface-alt py-16">
      <AppContainer>
        <h1 class="max-w-[20ch] font-heading text-3xl font-bold lg:text-4xl">
          {{ t('home.heading') }}
        </h1>
        <p class="mt-4 max-w-[60ch] text-lg text-muted">{{ t('home.subheading') }}</p>

        <div class="mt-8 flex flex-wrap gap-3">
          <AppButton :as="'a'" :href="localePath('/rates')">{{ t('home.cta_rates') }}</AppButton>
          <AppButton variant="secondary" :as="'a'" :href="localePath('/organizations')">
            {{ t('home.cta_organizations') }}
          </AppButton>
        </div>
      </AppContainer>
    </section>

    <RatesHighlight
      v-if="highlights"
      :highlights="highlights.data"
      :intent="highlights.meta.intent"
    />

    <NewsSection :articles="news?.data ?? []" />
  </div>
</template>
