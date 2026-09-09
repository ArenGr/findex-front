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
const localePath = useLocalePath()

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
  <div>
    <PageHero :title="t(`banks.category.${slug}.title`)" :subtitle="t(`banks.category.${slug}.intro`)">
      <template #eyebrow>
        <NuxtLink
          :to="localePath('/banks')"
          class="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary transition hover:bg-primary/15"
        >
          <svg class="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="15 18 9 12 15 6" /></svg>
          {{ t('banks.back_to_all') }}
        </NuxtLink>
      </template>
    </PageHero>

    <AppContainer class="pt-10 pb-16">
      <AppCard class="mx-auto max-w-2xl text-center">
        <AppBadge tone="accent">{{ t('banks.sample_label') }}</AppBadge>
        <p class="mt-3 text-base text-body-text">{{ t('banks.sample_body') }}</p>
        <AppButton class="mt-5" :as="'a'" :href="localePath('/contact')">
          {{ t('banks.sample_cta') }}
        </AppButton>
      </AppCard>
    </AppContainer>
  </div>
</template>
