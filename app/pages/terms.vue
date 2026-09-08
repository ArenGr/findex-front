<script setup lang="ts">
const { t } = useI18n()

useFindexSeo({
  title: t('page_meta.terms_title'),
  description: t('legal.terms.sections.0.body').slice(0, 155),
  path: '/terms',
})
</script>

<template>
  <LegalDocument document="terms" />
</template>
