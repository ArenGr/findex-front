<script setup lang="ts">
/**
 * /banks/all - the bank directory.
 *
 * Not /banks, which belongs to the bank-products hub. The old application had
 * to regex-whitelist its category wildcard so this fixed path was not swallowed
 * by it; here the static route simply wins over /banks/[category], but the two
 * still have to stay distinct URLs because both are indexed.
 */
const { t } = useI18n()
const localePath = useLocalePath()
</script>

<template>
  <CategoryLanding
    type="bank"
    path="/banks/all"
    :heading="t('categories.banks.heading')"
    :subtitle="t('categories.banks.subtitle')"
    :meta-title="t('categories.banks.meta_title')"
    :meta-description="t('categories.banks.meta_description')"
    :stat-label="t('categories.banks.stat_count')"
    :cta-label="t('categories.banks.cta')"
    :cta-path="localePath('/compare')"
  />
</template>
