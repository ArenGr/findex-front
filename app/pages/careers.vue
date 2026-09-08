<script setup lang="ts">
const { t } = useI18n()

useFindexSeo({
  title: t('page_meta.careers_title'),
  description: t('careers.intro'),
  path: '/careers',
})
</script>

<template>
  <ProsePage :heading="t('careers.heading')" :intro="t('careers.intro')">
    <section>
      <h2 class="font-heading text-xl font-semibold">{{ t('careers.open_roles_heading') }}</h2>
      <p class="mt-3 whitespace-pre-line leading-relaxed text-body-text">{{ t('careers.open_roles_body') }}</p>
    </section>

    <section class="mt-10">
      <h2 class="font-heading text-xl font-semibold">{{ t('careers.stay_in_touch_heading') }}</h2>
      <p class="mt-3 whitespace-pre-line leading-relaxed text-body-text">{{ t('careers.stay_in_touch_body') }}</p>
      <a href="mailto:careers@findex.am" class="mt-4 inline-block font-medium text-primary hover:underline">
        careers@findex.am
      </a>
    </section>
  </ProsePage>
</template>
