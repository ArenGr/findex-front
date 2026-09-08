<script setup lang="ts">
const { t } = useI18n()
const localePath = useLocalePath()

useFindexSeo({
  title: t('page_meta.team_title'),
  description: t('team.intro'),
  path: '/team',
})
</script>

<template>
  <ProsePage :heading="t('team.heading')" :intro="t('team.intro')">
    <p class="whitespace-pre-line leading-relaxed text-body-text">{{ t('team.body') }}</p>

    <p class="mt-8 border-t border-border-subtle pt-6 text-sm text-muted">
      {{ t('team.join_prompt') }}
      <NuxtLink :to="localePath('/careers')" class="font-medium text-primary hover:underline">
        {{ t('team.join_link') }}
      </NuxtLink>
    </p>
  </ProsePage>
</template>
