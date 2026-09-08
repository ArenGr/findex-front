<script setup lang="ts">
const { t } = useI18n()
const questions = useMessages().list('faq.questions')

useFindexSeo({
  title: t('page_meta.faq_title'),
  description: t('page_meta.faq_description'),
  path: '/faq',
})

/**
 * FAQPage markup, which the old site did not have anywhere. This is the one
 * page whose structured data can genuinely change how it appears in a result,
 * so the questions are published in a form a search engine can read.
 */
useJsonLd({
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: questions.value.map(item => ({
    '@type': 'Question',
    name: item.question,
    acceptedAnswer: { '@type': 'Answer', text: item.answer },
  })),
})
</script>

<template>
  <ProsePage :heading="t('faq.heading')" :intro="t('faq.intro')">
    <dl class="flex flex-col gap-8">
      <div v-for="(item, index) in questions" :key="index">
        <dt class="font-heading text-lg font-semibold text-ink">{{ item.question }}</dt>
        <dd class="mt-2 whitespace-pre-line leading-relaxed text-body-text">{{ item.answer }}</dd>
      </div>
    </dl>
  </ProsePage>
</template>
