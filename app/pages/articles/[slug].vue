<script setup lang="ts">
import type { Article } from '~/types/api'

const route = useRoute()
const { t, locale } = useI18n()
const localePath = useLocalePath()
const config = useRuntimeConfig()

const slug = computed(() => String(route.params.slug))

const { data, error } = await useApiData<{ data: Article, meta: { related: Article[] } }>(
  `article-${slug.value}`,
  `/articles/${slug.value}`,
)

if (error.value) {
  throw createError({
    statusCode: error.value.status === 404 ? 404 : 500,
    statusMessage: error.value.message,
    fatal: true,
  })
}

const article = computed(() => data.value!.data)
const related = computed(() => data.value!.meta.related)

const publishedOn = computed(() =>
  article.value.published_at
    ? new Date(article.value.published_at).toLocaleDateString(locale.value, {
        day: 'numeric', month: 'long', year: 'numeric',
      })
    : '',
)

useFindexSeo({
  title: `${article.value.title} — Findex`,
  description: article.value.summary,
  path: `/articles/${slug.value}`,
  image: article.value.featured_image_url ?? undefined,
  type: 'article',
  /*
   * An article is written once, in one language, but every locale prefix
   * serves it - so the same words are reachable at three URLs. The canonical
   * points at the language it was actually written in, and the hreflang set is
   * suppressed because there are no translations to point at.
   */
  canonicalLocale: article.value.language,
  alternates: false,
})

useJsonLd({
  '@context': 'https://schema.org',
  '@type': 'NewsArticle',
  headline: article.value.title,
  description: article.value.summary,
  inLanguage: article.value.language,
  datePublished: article.value.published_at,
  author: { '@type': 'Person', name: article.value.writer.name },
  publisher: { '@type': 'Organization', name: 'Findex', url: config.public.siteUrl },
  mainEntityOfPage: `${config.public.siteUrl}/${article.value.language}/articles/${slug.value}`,
  ...(article.value.featured_image_url ? { image: article.value.featured_image_url } : {}),
})
</script>

<template>
  <article class="py-16">
    <AppContainer>
      <div class="mx-auto max-w-3xl">
        <NuxtLink
          :to="localePath('/articles')"
          class="inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:underline"
        >← {{ t('articles.back_to_index') }}</NuxtLink>

        <h1 class="mt-6 break-words font-heading text-3xl font-bold leading-tight lg:text-4xl">
          {{ article.title }}
        </h1>

        <p v-if="article.excerpt" class="mt-4 text-lg leading-relaxed text-muted">
          {{ article.excerpt }}
        </p>

        <div class="mt-6 flex flex-wrap items-center gap-3 border-y border-border-subtle py-4 text-sm text-muted">
          <span
            class="flex size-10 items-center justify-center rounded-full bg-primary font-heading text-xs font-bold text-white"
            aria-hidden="true"
          >{{ article.writer.initials }}</span>

          <span>
            {{ t('articles.by') }}
            <span class="font-medium text-ink">{{ article.writer.name }}</span>
          </span>

          <template v-if="article.edited_by">
            <span aria-hidden="true">·</span>
            <span>{{ t('articles.edited_by', { name: article.edited_by }) }}</span>
          </template>

          <span aria-hidden="true">·</span>
          <time :datetime="article.published_at ?? undefined">{{ publishedOn }}</time>

          <span aria-hidden="true">·</span>
          <span>{{ t('articles.reading_time', { count: article.reading_minutes }) }}</span>
        </div>

        <img
          v-if="article.featured_image_url"
          :src="article.featured_image_url"
          alt=""
          class="mt-10 h-auto w-full rounded-card object-cover"
        >

        <ArticleBody v-if="article.body" :body="article.body" class="mt-10" />
      </div>

      <section v-if="related.length > 0" class="mt-16 border-t border-border-subtle pt-10">
        <h2 class="text-2xl font-bold">{{ t('articles.related_heading') }}</h2>
        <div class="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          <ArticleCard v-for="item in related" :key="item.slug" :article="item" />
        </div>
      </section>
    </AppContainer>
  </article>
</template>
