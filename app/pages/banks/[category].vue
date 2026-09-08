<script setup lang="ts">
import type { BankCategory } from '~/types/api'

/**
 * A bank product category that does not have collected data yet.
 *
 * These pages exist so there is something to show a partner before any offers
 * land - the shape of the comparison, and the fields we need from them. The
 * page is explicit that the figures are examples; a table of invented rates
 * presented as real would be worse than no page at all.
 *
 * /banks/mortgages and /banks/all are static routes and win over this one,
 * which is what keeps the real comparison and the bank directory distinct
 * from the placeholder.
 */
const route = useRoute()
const { t } = useI18n()

const slug = computed(() => String(route.params.category))

const { data } = await useApiData<{ data: BankCategory[], meta: { known: string[] } }>(
  'bank-categories',
  '/banks/categories',
)

// A category that is switched off, or was never a category, is a 404 - not a
// page explaining that it is switched off.
const enabled = computed(() => (data.value?.data ?? []).some(c => c.slug === slug.value))

if (!enabled.value) {
  throw createError({ statusCode: 404, statusMessage: 'Unknown product category', fatal: true })
}

useFindexSeo({
  title: t(`banks.category.${slug.value}.title`),
  description: t(`banks.category.${slug.value}.intro`),
  path: `/banks/${slug.value}`,
})
</script>

<template>
  <AppContainer class="py-16 pb-28">
    <div class="mx-auto max-w-2xl text-center">
      <h1 class="font-heading text-2xl font-bold lg:text-3xl">{{ t(`banks.category.${slug}.title`) }}</h1>
      <p class="mt-3 text-base text-muted">{{ t(`banks.category.${slug}.intro`) }}</p>
    </div>

    <AppCard class="mx-auto mt-10 max-w-2xl text-center">
      <AppBadge tone="accent">{{ t('banks.sample_label') }}</AppBadge>
      <p class="mt-3 text-base text-body-text">{{ t('banks.sample_body') }}</p>
      <AppButton class="mt-5" :as="'a'" :href="$localePath('/contact')">
        {{ t('banks.sample_cta') }}
      </AppButton>
    </AppCard>
  </AppContainer>
</template>
