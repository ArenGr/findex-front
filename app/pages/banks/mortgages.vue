<script setup lang="ts">
import type { MortgageComparison, MortgageMarket, MortgageScenario } from '~/types/api'

/**
 * The mortgage comparison.
 *
 * The scenario lives in the URL, like every other filter on this site: a
 * comparison someone worked out is a link they can send, and the first render
 * is the server's so the table is in the HTML rather than appearing when
 * JavaScript boots. The old page had exactly that problem in reverse - the
 * table lived in a client-side template and the page grew by around 975px the
 * moment Alpine started, which is why its rows ended up rendered twice, once
 * by Blade and once by JavaScript, from two rule sets that drifted apart.
 */
const route = useRoute()
const router = useRouter()
const { t, locale } = useI18n()
const localePath = useLocalePath()

const query = computed(() => {
  const value = (key: string) => {
    const raw = route.query[key]
    return raw === undefined || raw === '' ? undefined : String(raw)
  }

  return {
    amount: value('amount'),
    term_months: value('term_months'),
    down_payment_percent: value('down_payment_percent'),
    currency: value('currency'),
    category: value('category'),
  }
})

const { data: market } = await useApiData<MortgageMarket>('mortgage-market', '/mortgages/market')

const { data, pending } = await useApiData<MortgageComparison>(
  'mortgages',
  '/mortgages',
  () => query.value,
)

const scenario = computed(() => data.value!.meta.scenario)
const benchmark = computed(() => data.value!.meta.benchmark)
const meta = computed(() => data.value!.meta)

function apply(changes: Partial<MortgageScenario>) {
  const next: Record<string, string> = { ...(route.query as Record<string, string>) }

  for (const [key, value] of Object.entries(changes)) {
    if (value === null || value === undefined) delete next[key]
    else next[key] = String(value)
  }

  router.push({ path: route.path, query: next })
}

const money = (value: string | number | null) =>
  value === null ? '—' : new Intl.NumberFormat(locale.value, { maximumFractionDigits: 0 }).format(Number(value))

useFindexSeo({
  title: t('mortgages.meta_title'),
  description: t('mortgages.meta_description', {
    count: benchmark.value.organizations,
    rate: benchmark.value.lowest_rate ?? '—',
  }),
  path: '/banks/mortgages',
})
</script>

<template>
  <div>
    <PageHero :title="t('mortgages.heading')" :subtitle="t('mortgages.subheading')">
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

    <AppContainer class="pt-10 pb-28">
      <!-- The market first: a rate means nothing to most people until they know
           what everyone else is charging. -->
      <section class="mt-8">
        <h2 class="sr-only">{{ t('mortgages.market_heading') }}</h2>

        <div class="grid gap-4 sm:grid-cols-3">
          <AppCard>
            <h3 class="text-sm font-medium text-muted">{{ t('mortgages.market_lowest') }}</h3>
            <p class="tabular mt-2 text-3xl font-bold text-primary">{{ benchmark.lowest_rate ?? '—' }}%</p>
          </AppCard>

          <AppCard>
            <h3 class="text-sm font-medium text-muted">{{ t('mortgages.market_average') }}</h3>
            <p class="tabular mt-2 text-3xl font-bold text-ink">{{ benchmark.average_rate ?? '—' }}%</p>
          </AppCard>

          <AppCard>
            <h3 class="text-sm font-medium text-muted">{{ t('mortgages.market_lenders') }}</h3>
            <p class="tabular mt-2 text-3xl font-bold text-ink">{{ benchmark.organizations }}</p>
          </AppCard>
        </div>

        <p class="mt-2 text-xs text-subtle">{{ t('mortgages.market_basis') }}</p>
      </section>

      <div class="mt-8 grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
        <MortgageCalculator
          :scenario="scenario"
          :loan-amount="meta.loan_amount"
          :cohorts="meta.cohorts"
          :pending="pending"
          @change="apply"
        />

        <div>
          <MortgageTable
            v-if="data!.data.length > 0"
            :offers="data!.data"
            :currency="scenario.currency"
          />

          <AppCard v-else class="text-center">
            <p class="text-base text-muted">{{ t('mortgages.empty') }}</p>
          </AppCard>

          <p v-if="meta.ineligible_count > 0 || meta.incomplete_count > 0" class="mt-3 text-sm text-subtle">
            <template v-if="meta.ineligible_count > 0">
              {{ t('mortgages.ineligible_note', { count: meta.ineligible_count }) }}
            </template>
            <template v-if="meta.incomplete_count > 0">
              {{ t('mortgages.incomplete_note', { count: meta.incomplete_count }) }}
            </template>
          </p>
        </div>
      </div>

      <section v-if="market && market.data.overview.length > 1" class="mt-12">
        <h2 class="text-2xl font-bold">{{ t('mortgages.overview_heading') }}</h2>

        <div class="mt-4 overflow-x-auto rounded-card border border-border-subtle">
          <table class="w-full min-w-[30rem] border-collapse text-left">
            <thead>
              <tr class="border-b border-border-subtle bg-surface-container-low">
                <th scope="col" class="px-4 py-3 text-sm font-medium text-muted">{{ t('mortgages.category_label') }}</th>
                <th scope="col" class="px-4 py-3 text-right text-sm font-medium text-muted">{{ t('mortgages.market_average') }}</th>
                <th scope="col" class="px-4 py-3 text-right text-sm font-medium text-muted">{{ t('mortgages.market_lowest') }}</th>
                <th scope="col" class="px-4 py-3 text-right text-sm font-medium text-muted">{{ t('mortgages.offers_column') }}</th>
              </tr>
            </thead>
            <tbody>
              <tr
                v-for="row in market.data.overview"
                :key="row.currency + row.category"
                class="border-b border-border-subtle last:border-0"
              >
                <th scope="row" class="px-4 py-3 text-base font-normal text-ink">
                  {{ t(`mortgages.category.${row.category}`) }}
                  <span class="ml-2 text-sm text-subtle">{{ row.currency }}</span>
                </th>
                <td class="tabular px-4 py-3 text-right text-base">{{ row.average_rate }}%</td>
                <td class="tabular px-4 py-3 text-right text-base text-primary">{{ row.lowest_rate }}%</td>
                <td class="tabular px-4 py-3 text-right text-sm text-muted">{{ row.offers }}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <p class="mt-8 max-w-[70ch] text-xs text-subtle">{{ t('mortgages.disclaimer') }}</p>
    </AppContainer>
  </div>
</template>
