<script setup lang="ts">
import type { AutoInsuranceQuote, AutoInsuranceResult } from '~/types/api'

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

const money = (value: string | number | null) =>
  value === null ? '—' : new Intl.NumberFormat(locale.value, { maximumFractionDigits: 0 }).format(Number(value))

/** What this quote costs over the cheapest one, in the same currency. */
function extra(quote: AutoInsuranceQuote): number | null {
  const cheapest = result.value.cheapest
  if (cheapest === null || quote.premium_amount === null) return null

  const difference = Number(quote.premium_amount) - Number(cheapest)
  return difference > 0 ? difference : null
}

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
    <div class="mx-auto max-w-3xl">
      <div class="flex flex-wrap items-center gap-4">
        <span class="flex size-12 shrink-0 items-center justify-center rounded-2xl border border-insurance-line bg-insurance-tint">
          <ShieldMark class="size-6" />
        </span>

        <div class="min-w-0">
          <h1 class="font-heading text-2xl font-bold break-words text-ink">
            {{ t('insurance.results_heading', { plate: result.vehicle_plate }) }}
          </h1>
          <p class="mt-1 text-sm text-muted">
            {{ t('insurance.results_sub', { count: result.contract_term_months }) }}
          </p>
        </div>
      </div>

      <ul v-if="result.quotes.length > 0" class="mt-8 flex flex-col gap-3">
        <li v-for="(quote, index) in result.quotes" :key="quote.id">
          <!-- The cheapest row is the answer to the question, so it is the one
               that looks like the card that sent people here. -->
          <div
            class="rounded-3xl border p-5 sm:p-6"
            :class="[
              index === 0 ? 'border-insurance-line bg-insurance-tint' : 'border-placeholder bg-white shadow-[0_4px_20px_rgb(0_0_0/0.05)]',
              quote.is_interested && 'ring-1 ring-primary',
            ]"
          >
            <div class="flex flex-wrap items-center justify-between gap-x-6 gap-y-4">
              <div class="min-w-0">
                <p class="flex flex-wrap items-center gap-2 text-lg font-semibold text-ink">
                  {{ quote.organization.name }}
                  <AppBadge v-if="index === 0" tone="buy">{{ t('insurance.cheapest') }}</AppBadge>
                  <AppBadge v-if="quote.is_interested">{{ t('insurance.chosen') }}</AppBadge>
                </p>
                <p v-if="quote.coverage_summary" class="mt-1 text-sm text-muted">
                  {{ quote.coverage_summary }}
                </p>
                <p v-if="extra(quote) !== null" class="mt-1 text-sm text-subtle">
                  {{ t('insurance.more_than_cheapest', {
                    amount: money(extra(quote)),
                    currency: quote.premium_currency,
                  }) }}
                </p>
              </div>

              <div class="flex shrink-0 items-center gap-5">
                <p
                  class="tabular text-right font-bold whitespace-nowrap sm:w-40"
                  :class="index === 0 ? 'text-3xl text-primary-dark' : 'text-2xl text-ink'"
                >
                  {{ money(quote.premium_amount) }}
                  <span class="text-sm font-normal text-muted">{{ quote.premium_currency }}</span>
                </p>

                <AppButton
                  v-if="!quote.is_interested"
                  size="sm" :variant="index === 0 ? 'primary' : 'secondary'" :disabled="marking"
                  @click="markInterested(quote.id)"
                >{{ t('insurance.choose') }}</AppButton>
              </div>
            </div>
          </div>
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

      <div class="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-border-subtle pt-6">
        <p class="max-w-[52ch] text-sm text-subtle">{{ t('insurance.results_note') }}</p>

        <NuxtLink :to="localePath('/insurance/auto')" class="btn btn-secondary">
          {{ t('insurance.new_request') }}
        </NuxtLink>
      </div>
    </div>
  </AppContainer>
</template>
