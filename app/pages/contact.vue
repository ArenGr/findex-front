<script setup lang="ts">
const { t } = useI18n()
const channels = useMessages().list('contact.channels')

useFindexSeo({
  title: t('page_meta.contact_title'),
  description: t('page_meta.contact_description'),
  path: '/contact',
})
</script>

<template>
  <ProsePage :heading="t('contact.heading')" :intro="t('contact.intro')">
    <ul class="grid gap-4 sm:grid-cols-2">
      <li v-for="channel in channels" :key="channel.email">
        <AppCard class="h-full">
          <h2 class="font-heading text-base font-semibold text-ink">{{ channel.title }}</h2>
          <p class="mt-2 text-sm text-muted">{{ channel.body }}</p>
          <a
            :href="`mailto:${channel.email}`"
            class="mt-3 inline-block text-sm font-medium text-primary hover:underline"
          >{{ channel.email }}</a>
        </AppCard>
      </li>
    </ul>
  </ProsePage>
</template>
