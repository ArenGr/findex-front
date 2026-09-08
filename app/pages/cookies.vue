<script setup lang="ts">
const { t } = useI18n()

useFindexSeo({
  title: t('page_meta.cookies_title'),
  description: t('legal.cookies.sections.0.body').slice(0, 155),
  path: '/cookies',
})
</script>

<template>
  <LegalDocument document="cookies" />
</template>
