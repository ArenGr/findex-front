<script setup lang="ts">
import type { AutoInsuranceResult } from '~/types/api'

const route = useRoute()
const { t, locale } = useI18n()
const localePath = useLocalePath()
const api = useApi()

const id = computed(() => String(route.params.id))
const token = computed(() => (route.query.token ? String(route.query.token) : undefined))

const { data, error, refresh } = await useApiData<{ data: AutoInsuranceResult }>(
  `insurance-result-${id.value}`,
  `/insurance/auto/${id.value}`,
  () => ({ token: token.value }),
)

if (error.value) {
  throw createError({
    statusCode: error.value.status === 404 ? 404 : 500,
    statusMessage: error.value.message,
    fatal: true,
  })
}

const result = computed(() => data.value!.data)

const money = (value: string | null) =>
  value === null ? '—' : new Intl.NumberFormat(locale.value, { maximumFractionDigits: 0 }).format(Number(value))

const marking = ref(false)

async function markInterested(quoteId: number) {
  marking.value = true

  try {
    await api.post(`/insurance/auto/${id.value}/quotes/${quoteId}/interested`, {})
    await refresh()
  }
  finally {
    marking.value = false
  }
}

useFindexSeo({
  title: t('insurance.results_title'),
  description: t('insurance.results_meta'),
  path: `/insurance/auto/${id.value}`,
  noindex: true,
})
</script>

<template>
  <AppContainer class="py-12 pb-24">
    <div class="mx-auto max-w-2xl">
      <h1 class="font-heading text-2xl font-bold">
        {{ t('insurance.results_heading', { plate: result.vehicle_plate }) }}
      </h1>
      <p class="mt-2 text-muted">
        {{ t('insurance.results_sub', { count: result.contract_term_months }) }}
      </p>

      <ul v-if="result.quotes.length > 0" class="mt-8 flex flex-col gap-3">
        <li v-for="(quote, index) in result.quotes" :key="quote.id">
          <AppCard :class="quote.is_interested && 'border-primary ring-1 ring-primary'">
            <div class="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p class="flex items-center gap-2 font-medium text-ink">
                  {{ quote.organization.name }}
                  <AppBadge v-if="index === 0" tone="buy">{{ t('insurance.cheapest') }}</AppBadge>
                  <AppBadge v-if="quote.is_interested">{{ t('insurance.chosen') }}</AppBadge>
                </p>
                <p v-if="quote.coverage_summary" class="mt-1 text-sm text-muted">
                  {{ quote.coverage_summary }}
                </p>
              </div>

              <div class="text-right">
                <p class="tabular text-2xl font-bold text-ink">
                  {{ money(quote.premium_amount) }}
                  <span class="text-sm font-normal text-muted">{{ quote.premium_currency }}</span>
                </p>
                <AppButton
                  v-if="!quote.is_interested"
                  class="mt-2" size="sm" variant="secondary" :disabled="marking"
                  @click="markInterested(quote.id)"
                >{{ t('insurance.choose') }}</AppButton>
              </div>
            </div>
          </AppCard>
        </li>
      </ul>

      <AppCard v-else class="mt-8 text-center">
        <p class="text-base text-muted">{{ t('insurance.none_priced') }}</p>
      </AppCard>

      <!-- Kept visible: "one insurer would not price this" is worth saying. -->
      <p v-if="result.declined.length > 0" class="mt-4 text-sm text-subtle">
        {{ t('insurance.declined_note', {
          names: result.declined.map(d => d.organization.name).join(', '),
        }) }}
      </p>

      <p class="mt-8 text-sm text-subtle">{{ t('insurance.results_note') }}</p>

      <p class="mt-6 text-center text-sm">
        <NuxtLink :to="localePath('/insurance/auto')" class="text-accent-blue hover:underline">
          {{ t('insurance.new_request') }}
        </NuxtLink>
      </p>
    </div>
  </AppContainer>
</template>
