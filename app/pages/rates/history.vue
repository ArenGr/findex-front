<script setup lang="ts">
import type { Currency, RateHistoryPoint } from '~/types/api'

/**
 * /rates/history - how the market has moved.
 *
 * Its own page rather than a panel on /rates, as it was before: a chart is a
 * second question, and the board is answering the first one.
 */
const route = useRoute()
const router = useRouter()
const { t, locale } = useI18n()
const localePath = useLocalePath()

const RANGES = [7, 30, 90, 365]

const code = computed(() => String(route.query.currency ?? 'USD').toUpperCase())
const days = computed(() => {
  const raw = Number(route.query.days ?? 30)
  return RANGES.includes(raw) ? raw : 30
})

const { data: currencies } = await useApiData<{ data: Currency[] }>('currencies', '/currencies')

const { data, error } = await useApiData<{
  data: RateHistoryPoint[]
  meta: { currency: string, rate_type: string, days: number }
}>('rate-history', '/rates/history', () => ({ currency: code.value, days: days.value }))

if (error.value) {
  throw createError({
    statusCode: error.value.status === 404 ? 404 : 500,
    statusMessage: error.value.message,
    fatal: true,
  })
}

const points = computed(() => data.value?.data ?? [])

/** What the window actually contained, from the points themselves. */
const summary = computed(() => {
  if (points.value.length === 0) return null

  const buys = points.value.map(p => Number(p.buy))
  const sells = points.value.map(p => Number(p.sell))

  return {
    highestBuy: Math.max(...buys).toFixed(2),
    lowestSell: Math.min(...sells).toFixed(2),
    averageBuy: (buys.reduce((a, b) => a + b, 0) / buys.length).toFixed(2),
  }
})

function apply(changes: Record<string, string | number>) {
  router.push({ path: route.path, query: { ...route.query, ...changes } })
}

useFindexSeo({
  title: t('rates.history.heading', { code: code.value }),
  description: t('rates.history.meta', { code: code.value }),
  path: '/rates/history',
})
</script>

<template>
  <AppContainer class="py-10 pb-24">
    <nav aria-label="Breadcrumb" class="mb-6">
      <ol class="flex flex-wrap items-center gap-2 text-sm text-muted">
        <li><NuxtLink :to="localePath('/')" class="hover:text-primary">Findex</NuxtLink></li>
        <li aria-hidden="true">/</li>
        <li>
          <NuxtLink :to="localePath('/rates')" class="hover:text-primary">{{ t('rates.all_heading') }}</NuxtLink>
        </li>
        <li aria-hidden="true">/</li>
        <li class="text-ink">{{ t('rates.history.crumb') }}</li>
      </ol>
    </nav>

    <header>
      <h1 class="text-3xl font-bold">{{ t('rates.history.heading', { code }) }}</h1>
      <p class="mt-2 max-w-[65ch] text-base text-muted">
        {{ t('rates.history.subheading', { code, count: points.length }) }}
      </p>
    </header>

    <div class="mt-6 flex flex-wrap items-end gap-3">
      <label class="flex flex-col gap-1">
        <span class="text-xs font-medium text-muted">{{ t('rates.currency_label') }}</span>
        <select
          class="rounded-card border border-border-subtle bg-surface px-3 py-2 text-sm"
          :value="code"
          @change="apply({ currency: ($event.target as HTMLSelectElement).value })"
        >
          <option v-for="currency in currencies?.data ?? []" :key="currency.code" :value="currency.code">
            {{ currency.code }} — {{ currency.name }}
          </option>
        </select>
      </label>

      <div class="flex gap-1" role="group" :aria-label="t('rates.history.range_label')">
        <button
          v-for="range in RANGES"
          :key="range"
          type="button"
          class="rounded-card px-3 py-2 text-sm transition-colors"
          :class="range === days ? 'bg-primary text-white' : 'text-muted hover:text-ink'"
          :aria-pressed="range === days"
          @click="apply({ days: range })"
        >{{ t('rates.history.range', { days: range }) }}</button>
      </div>
    </div>

    <AppCard class="mt-6">
      <RateHistoryChart :points="points" :currency-code="code" />
    </AppCard>

    <div v-if="summary" class="mt-6 grid gap-4 sm:grid-cols-3">
      <AppCard>
        <h2 class="text-sm font-medium text-muted">{{ t('rates.history.highest') }}</h2>
        <p class="tabular mt-2 text-2xl font-bold text-primary">{{ summary.highestBuy }}</p>
      </AppCard>
      <AppCard>
        <h2 class="text-sm font-medium text-muted">{{ t('rates.history.lowest') }}</h2>
        <p class="tabular mt-2 text-2xl font-bold text-accent-red">{{ summary.lowestSell }}</p>
      </AppCard>
      <AppCard>
        <h2 class="text-sm font-medium text-muted">{{ t('rates.summary_average') }}</h2>
        <p class="tabular mt-2 text-2xl font-bold text-ink">{{ summary.averageBuy }}</p>
      </AppCard>
    </div>

    <p class="mt-6 text-sm text-subtle">{{ t('rates.history.more_soon') }}</p>

    <p class="mt-8 text-sm">
      <NuxtLink :to="localePath(`/rates/${code.toLowerCase()}`)" class="text-accent-blue hover:underline">
        {{ t('rates.landing.compare_all', { code }) }}
      </NuxtLink>
    </p>
  </AppContainer>
</template>
