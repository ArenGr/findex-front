<script setup lang="ts">
/**
 * /insurance/companies, not /insurance/all - "companies" is the label the
 * Insurance nav menu already uses, and reads more naturally here than "all"
 * does for insurance specifically.
 */
const { t } = useI18n()
const localePath = useLocalePath()
</script>

<template>
  <CategoryLanding
    type="insurance"
    path="/insurance/companies"
    :heading="t('categories.insurance.heading')"
    :subtitle="t('categories.insurance.subtitle')"
    :meta-title="t('categories.insurance.meta_title')"
    :meta-description="t('categories.insurance.meta_description')"
    :stat-label="t('categories.insurance.stat_count')"
    :cta-label="t('categories.insurance.cta')"
    :cta-path="localePath('/insurance/auto')"
  />
</template>
