<script setup lang="ts">
const { t } = useI18n()
const localePath = useLocalePath()
</script>

<template>
  <CategoryLanding
    type="tourism"
    path="/travel-agencies"
    :heading="t('categories.travel_agencies.heading')"
    :subtitle="t('categories.travel_agencies.subtitle')"
    :meta-title="t('categories.travel_agencies.meta_title')"
    :meta-description="t('categories.travel_agencies.meta_description')"
    :stat-label="t('categories.travel_agencies.stat_count')"
    :cta-label="t('categories.travel_agencies.cta')"
    :cta-path="localePath('/tourism')"
  />
</template>
