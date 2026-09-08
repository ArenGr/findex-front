<script setup lang="ts">
/**
 * /news - what has shipped on Findex, newest first.
 *
 * Distinct from /articles, which is writing about the market. This is the
 * product's own changelog, and the old site published it at this path.
 */
const { t } = useI18n()
const updates = useMessages().list('company_news.updates')

const tone = (status: string) =>
  status === 'newest' ? 'buy' : status === 'soon' ? 'accent' : 'neutral'

useFindexSeo({
  title: t('page_meta.news_title'),
  description: t('page_meta.news_description'),
  path: '/news',
})
</script>

<template>
  <ProsePage :heading="t('company_news.heading')" :intro="t('company_news.intro')">
    <ol class="flex flex-col gap-8">
      <li v-for="(update, index) in updates" :key="index">
        <AppBadge :tone="tone(update.status)">
          {{ t(`company_news.status.${update.status}`) }}
        </AppBadge>
        <h2 class="mt-2 font-heading text-lg font-semibold text-ink">{{ update.title }}</h2>
        <p class="mt-2 whitespace-pre-line leading-relaxed text-body-text">{{ update.body }}</p>
      </li>
    </ol>
  </ProsePage>
</template>
