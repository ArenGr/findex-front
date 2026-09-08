<script setup lang="ts">
import type { Article } from '~/types/api'

/**
 * The home page's article strip.
 *
 * Renders nothing when there is nothing published in this language, rather
 * than an empty heading over blank space - which is the state the site has
 * actually been in, since no article has ever been published.
 */
defineProps<{ articles: Article[] }>()

const { t } = useI18n()
const localePath = useLocalePath()
</script>

<template>
  <section v-if="articles.length > 0" class="border-t border-border-subtle py-16">
    <AppContainer>
      <div class="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 class="font-heading text-2xl font-bold lg:text-3xl">{{ t('articles.news_heading') }}</h2>
          <p class="mt-2 max-w-2xl text-sm text-muted">{{ t('articles.news_subtitle') }}</p>
        </div>

        <NuxtLink :to="localePath('/articles')" class="text-sm font-medium text-accent-blue hover:underline">
          {{ t('articles.view_all') }}
        </NuxtLink>
      </div>

      <div class="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        <ArticleCard v-for="article in articles" :key="article.slug" :article="article" />
      </div>
    </AppContainer>
  </section>
</template>
