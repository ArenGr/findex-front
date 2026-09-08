<script setup lang="ts">
import type { Article } from '~/types/api'

defineProps<{ article: Article }>()

const { t, locale } = useI18n()
const localePath = useLocalePath()

const published = (iso: string | null) =>
  iso ? new Date(iso).toLocaleDateString(locale.value, { day: 'numeric', month: 'long', year: 'numeric' }) : ''
</script>

<template>
  <AppCard :padded="false">
    <NuxtLink :to="localePath(`/articles/${article.slug}`)" class="block">
      <img
        v-if="article.featured_image_url"
        :src="article.featured_image_url"
        alt=""
        loading="lazy"
        class="h-40 w-full rounded-t-card object-cover"
      >

      <div class="p-5">
        <h3 class="text-lg font-semibold leading-snug text-ink">{{ article.title }}</h3>
        <p class="mt-2 line-clamp-3 text-sm text-muted">{{ article.summary }}</p>

        <p class="mt-4 flex flex-wrap items-center gap-2 text-xs text-subtle">
          <span>{{ article.writer.name }}</span>
          <span aria-hidden="true">·</span>
          <span>{{ published(article.published_at) }}</span>
          <span aria-hidden="true">·</span>
          <span>{{ t('articles.reading_time', { count: article.reading_minutes }) }}</span>
        </p>
      </div>
    </NuxtLink>
  </AppCard>
</template>
