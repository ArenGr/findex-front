<script setup lang="ts">
import type { ArticleList } from '~/types/api'

/**
 * The article archive.
 *
 * This URL is new. The old site published articles at /articles/{slug} but had
 * no index at all - they were only reachable from a strip on the home page, so
 * anything that fell off the end of that strip was effectively unlinked and
 * only findable if a crawler already knew the URL. A hub costs nothing, adds no
 * redirect (nothing lived here before), and gives every article a permanent
 * internal link.
 */
const route = useRoute()
const { t, locale } = useI18n()

const { data } = await useApiData<ArticleList>(
  'articles',
  '/articles',
  () => ({ language: locale.value, page: route.query.page }),
)

const pagination = computed(() => data.value!.pagination)

useFindexSeo({
  title: t('articles.heading'),
  description: t('articles.meta'),
  path: '/articles',
})
</script>

<template>
  <AppContainer class="py-10 pb-28">
    <header>
      <h1 class="text-3xl font-bold">{{ t('articles.heading') }}</h1>
      <p class="mt-2 max-w-[65ch] text-base text-muted">{{ t('articles.subheading') }}</p>
    </header>

    <div v-if="data!.data.length > 0" class="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      <ArticleCard v-for="article in data!.data" :key="article.slug" :article="article" />
    </div>

    <AppCard v-else class="mt-8 text-center">
      <p class="text-base text-muted">{{ t('articles.empty') }}</p>
    </AppCard>

    <nav
      v-if="pagination.last_page > 1"
      class="mt-8 flex items-center justify-between"
      :aria-label="t('articles.pagination_label')"
    >
      <AppButton
        variant="secondary" size="sm" :disabled="pagination.page <= 1"
        @click="$router.push({ query: { ...route.query, page: String(pagination.page - 1) } })"
      >{{ t('rates.pagination_previous') }}</AppButton>

      <span class="text-sm text-muted">
        {{ t('rates.pagination_position', { page: pagination.page, of: pagination.last_page }) }}
      </span>

      <AppButton
        variant="secondary" size="sm" :disabled="pagination.page >= pagination.last_page"
        @click="$router.push({ query: { ...route.query, page: String(pagination.page + 1) } })"
      >{{ t('rates.pagination_next') }}</AppButton>
    </nav>
  </AppContainer>
</template>
