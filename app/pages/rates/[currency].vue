<script setup lang="ts">
import type { ApiCollection, CurrencyBoard, CurrencyBoardMeta } from '~/types/api'
import { formatAverage, formatRate, relativeTime } from '~/utils/format'

/**
 * The per-currency landing page - /hy/rates/usd and its siblings.
 *
 * This is the reference implementation for every migrated page: one API call,
 * resolved on the server, rendered into the response. Nothing here fetches on
 * mount, and nothing here decides a business rule - the ranking, the market
 * leaders and which rate types are worth offering all arrive already decided.
 */

const route = useRoute()
const { t, locale } = useI18n()
const localePath = useLocalePath()
const config = useRuntimeConfig()

const code = computed(() => String(route.params.currency).toUpperCase())

const { data, error } = await useApiData<
  { data: CurrencyBoard; meta: CurrencyBoardMeta }
>(`rates-${code.value}`, `/rates/${code.value}`)

// A currency nobody tracks is a 404, not an empty page. Rendering a blank
// board for /rates/xyz would leave a soft 404 in the index.
if (error.value) {
  throw createError({
    statusCode: error.value.status === 404 ? 404 : 500,
    statusMessage: error.value.message,
    fatal: true,
  })
}

const board = computed(() => data.value!.data)
const meta = computed(() => data.value!.meta)

const updated = computed(() => relativeTime(meta.value.updated_at, locale.value))

useFindexSeo({
  title: t('rates.landing.heading', { code: code.value }),
  description: t('rates.landing.meta', {
    code: code.value,
    buy: formatRate(board.value.best.highest_buy?.buy_rate),
    sell: formatRate(board.value.best.lowest_sell?.sell_rate),
  }),
  path: `/rates/${code.value.toLowerCase()}`,
})

/*
 * Structured data. The old site had this on exactly one page - this one - so
 * it is reproduced rather than dropped, and the breadcrumb trail is added
 * because the page has a real position in a hierarchy and never said so.
 */
useJsonLd({
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'ExchangeRateSpecification',
      currency: code.value,
      currentExchangeRate: {
        '@type': 'UnitPriceSpecification',
        price: board.value.best.lowest_sell?.sell_rate ?? null,
        priceCurrency: 'AMD',
      },
    },
    {
      '@type': 'BreadcrumbList',
      itemListElement: [
        {
          '@type': 'ListItem',
          position: 1,
          name: 'Findex',
          item: `${config.public.siteUrl}/${locale.value}`,
        },
        {
          '@type': 'ListItem',
          position: 2,
          name: t('rates.all_heading'),
          item: `${config.public.siteUrl}/${locale.value}/rates`,
        },
        {
          '@type': 'ListItem',
          position: 3,
          name: t('rates.landing.heading', { code: code.value }),
        },
      ],
    },
  ],
})
</script>

<template>
  <AppContainer class="py-10">
    <nav aria-label="Breadcrumb" class="mb-6">
      <ol class="flex items-center gap-2 text-sm text-muted">
        <li><NuxtLink :to="localePath('/')" class="hover:text-primary">Findex</NuxtLink></li>
        <li aria-hidden="true">/</li>
        <li>
          <NuxtLink :to="localePath('/rates')" class="hover:text-primary">
            {{ t('rates.all_heading') }}
          </NuxtLink>
        </li>
        <li aria-hidden="true">/</li>
        <li class="text-ink">{{ code }}</li>
      </ol>
    </nav>

    <header>
      <h1 class="text-3xl font-bold">
        {{ t('rates.landing.heading', { code }) }}
      </h1>
      <p class="mt-3 max-w-[65ch] text-base text-muted">
        {{ t('rates.landing.subheading', {
          code,
          count: board.average.organizations,
          time: updated,
        }) }}
      </p>
    </header>

    <div class="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      <BestRateCard
        :heading="t('rates.landing.best_sell_heading', { code })"
        :rate="board.best.highest_buy"
        side="buy"
        :caption="t('rates.landing.you_get', { code })"
      />
      <BestRateCard
        :heading="t('rates.landing.best_buy_heading', { code })"
        :rate="board.best.lowest_sell"
        side="sell"
        :caption="t('rates.landing.you_pay', { code })"
      />

      <AppCard>
        <h2 class="text-sm font-medium text-muted">{{ t('rates.landing.average') }}</h2>
        <p class="tabular mt-2 text-3xl font-bold text-ink">
          {{ formatAverage(board.average.average_buy) }}
          <span class="text-base font-normal text-muted">/ {{ formatAverage(board.average.average_sell) }}</span>
        </p>
        <p class="mt-1 text-sm text-muted">
          {{ t('rates.buy') }} / {{ t('rates.sell') }} · {{ board.average.organizations }}
        </p>
      </AppCard>
    </div>

    <section class="mt-10">
      <h2 class="text-2xl font-bold">{{ t('rates.landing.where', { code }) }}</h2>
      <div class="mt-4">
        <RateTable :rates="board.rates" :currency-code="code" />
      </div>
    </section>

    <!-- The official reference rate, kept clearly apart from the board above:
         it is published for information, not a counter anyone can walk up to. -->
    <AppCard v-if="board.central_bank" class="mt-6">
      <div class="flex flex-wrap items-baseline justify-between gap-3">
        <div>
          <h2 class="text-sm font-medium text-muted">
            {{ t('rates.rate_type.central_bank') }}
          </h2>
          <p class="tabular mt-1 text-xl font-semibold text-ink">
            {{ formatRate(board.central_bank.buy_rate) }} AMD
          </p>
        </div>
        <p class="max-w-[45ch] text-xs text-subtle">
          {{ t('rates.landing.central_bank_note') }}
        </p>
      </div>
    </AppCard>
  </AppContainer>
</template>
