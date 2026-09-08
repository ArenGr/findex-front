<script setup lang="ts">
const { t } = useI18n()
const localePath = useLocalePath()

/**
 * The old copy carried a Laravel route name per topic. Those names mean
 * nothing here, so they are mapped to the paths this application publishes -
 * and a topic whose destination has not been migrated yet simply loses its
 * link rather than becoming a dead one.
 */
const ROUTES: Record<string, string> = {
  'rates.index': '/rates',
  'organizations.index': '/organizations',
  'banks.index': '/banks',
  'tourism.request': '/tourism',
  'articles.index': '/articles',
}

const raw = useMessages().list('help.topics')

const topics = computed(() => raw.value.map(topic => ({
  title: topic.title,
  body: topic.body,
  label: topic.link_label,
  to: ROUTES[topic.route] ? localePath(ROUTES[topic.route]!) : null,
})))

useFindexSeo({
  title: t('page_meta.help_title'),
  description: t('page_meta.help_description'),
  path: '/help',
})
</script>

<template>
  <ProsePage :heading="t('help.heading')" :intro="t('help.intro')">
    <ul class="flex flex-col gap-6">
      <li v-for="topic in topics" :key="topic.title">
        <AppCard>
          <h2 class="font-heading text-base font-semibold text-ink">{{ topic.title }}</h2>
          <p class="mt-2 text-sm leading-relaxed text-muted">{{ topic.body }}</p>
          <NuxtLink
            v-if="topic.to"
            :to="topic.to"
            class="mt-3 inline-block text-sm font-medium text-primary hover:underline"
          >{{ topic.label }}</NuxtLink>
        </AppCard>
      </li>
    </ul>
  </ProsePage>
</template>
