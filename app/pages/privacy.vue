<script setup lang="ts">
const { t } = useI18n()

useFindexSeo({
  title: t('page_meta.privacy_title'),
  description: t('legal.privacy.sections.0.body').slice(0, 155),
  path: '/privacy',
})
</script>

<template>
  <LegalDocument document="privacy" />
</template>
