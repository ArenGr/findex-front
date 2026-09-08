<script setup lang="ts">
import type { MarketSummary, RateIntent } from '~/types/api'
import { formatAmount, formatRate } from '~/utils/format'

const props = defineProps<{
  market: MarketSummary
  intent: RateIntent
  currencyCode: string
  /** The amount the visitor entered, if any. */
  amount: string | null
}>()

const { t, locale } = useI18n()

/**
 * The saving is only worth stating when there is a choice to be made. With one
 * quote on the board there is no alternative to compare against, and the API
 * returns null for exactly that reason.
 */
const hasSaving = computed(() => props.market.saving !== null && props.amount !== null)
</script>

<template>
  <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
    <AppCard>
      <h2 class="text-sm font-medium text-muted">
        {{ t(intent === 'sell' ? 'rates.summary_best_sell' : 'rates.summary_best_buy', { code: currencyCode }) }}
      </h2>
      <p class="tabular mt-2 text-2xl font-bold" :class="intent === 'sell' ? 'text-primary' : 'text-accent-red'">
        {{ formatRate(market.best) }}
        <span class="text-sm font-normal text-muted">AMD</span>
      </p>
    </AppCard>

    <AppCard>
      <h2 class="text-sm font-medium text-muted">{{ t('rates.summary_average') }}</h2>
      <p class="tabular mt-2 text-2xl font-bold text-ink">{{ formatRate(market.average) }}</p>
      <p class="mt-1 text-xs text-subtle">
        {{ t('rates.summary_across', { count: market.organizations }) }}
      </p>
    </AppCard>

    <AppCard>
      <h2 class="text-sm font-medium text-muted">{{ t('rates.summary_spread') }}</h2>
      <p class="tabular mt-2 text-2xl font-bold text-ink">{{ formatRate(market.spread) }}</p>
      <p class="mt-1 text-xs text-subtle">{{ t('rates.summary_spread_hint') }}</p>
    </AppCard>

    <AppCard>
      <h2 class="text-sm font-medium text-muted">{{ t('rates.summary_saving') }}</h2>
      <p v-if="hasSaving" class="tabular mt-2 text-2xl font-bold text-primary">
        {{ formatAmount(market.saving, locale) }}
        <span class="text-sm font-normal text-muted">AMD</span>
      </p>
      <p v-else class="mt-2 text-sm text-subtle">{{ t('rates.summary_saving_hint') }}</p>
    </AppCard>
  </div>
</template>
