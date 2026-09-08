<script setup lang="ts">
import type { MortgageScenario } from '~/types/api'

/**
 * The borrower's scenario.
 *
 * It computes nothing. Every figure that depends on these inputs - who
 * qualifies, what it costs a month, which lender is cheapest - comes back from
 * the API, because the old site worked out those answers twice, in two
 * languages, with rules that had drifted apart.
 *
 * What it does own is the loan amount preview, which is arithmetic on the two
 * numbers already on screen and would be a round trip for nothing.
 */
const props = defineProps<{
  scenario: MortgageScenario
  loanAmount: number
  cohorts: Array<{ currency: string, category: string, offers: number }>
  pending: boolean
}>()

const emit = defineEmits<{ change: [Partial<MortgageScenario>] }>()

const { t, locale } = useI18n()

const currencies = computed(() => [...new Set(props.cohorts.map(c => c.currency))])
const categories = computed(() =>
  [...new Set(props.cohorts.filter(c => c.currency === props.scenario.currency).map(c => c.category))],
)

const money = (value: number) => new Intl.NumberFormat(locale.value, { maximumFractionDigits: 0 }).format(value)

const years = computed(() => Math.round(props.scenario.term_months / 12))
</script>

<template>
  <AppCard>
    <h2 class="text-lg font-semibold">{{ t('mortgages.scenario_heading') }}</h2>

    <div class="mt-4 grid gap-4 sm:grid-cols-2">
      <label class="flex flex-col gap-1">
        <span class="text-sm font-medium text-muted">{{ t('mortgages.property_price') }}</span>
        <input
          type="number"
          inputmode="numeric"
          min="100000"
          step="100000"
          class="rounded-card border border-border-subtle bg-surface px-3 py-2 text-sm"
          :value="scenario.amount"
          @change="emit('change', { amount: Number(($event.target as HTMLInputElement).value) })"
        >
      </label>

      <label class="flex flex-col gap-1">
        <span class="text-sm font-medium text-muted">
          {{ t('mortgages.down_payment') }} — {{ scenario.down_payment_percent ?? 0 }}%
        </span>
        <input
          type="range"
          min="0"
          max="90"
          step="5"
          class="mt-2 accent-primary"
          :value="scenario.down_payment_percent ?? 0"
          @input="emit('change', { down_payment_percent: Number(($event.target as HTMLInputElement).value) })"
        >
      </label>

      <label class="flex flex-col gap-1">
        <span class="text-sm font-medium text-muted">
          {{ t('mortgages.term') }} — {{ t('mortgages.years', { count: years }) }}
        </span>
        <input
          type="range"
          min="12"
          max="360"
          step="12"
          class="mt-2 accent-primary"
          :value="scenario.term_months"
          @input="emit('change', { term_months: Number(($event.target as HTMLInputElement).value) })"
        >
      </label>

      <div class="flex flex-col gap-2">
        <label v-if="currencies.length > 1" class="flex flex-col gap-1">
          <span class="text-sm font-medium text-muted">{{ t('rates.currency_label') }}</span>
          <select
            class="rounded-card border border-border-subtle bg-surface px-3 py-2 text-sm"
            :value="scenario.currency"
            @change="emit('change', { currency: ($event.target as HTMLSelectElement).value })"
          >
            <option v-for="currency in currencies" :key="currency" :value="currency">{{ currency }}</option>
          </select>
        </label>

        <label v-if="categories.length > 1" class="flex flex-col gap-1">
          <span class="text-sm font-medium text-muted">{{ t('mortgages.category_label') }}</span>
          <select
            class="rounded-card border border-border-subtle bg-surface px-3 py-2 text-sm"
            :value="scenario.category"
            @change="emit('change', { category: ($event.target as HTMLSelectElement).value })"
          >
            <option v-for="category in categories" :key="category" :value="category">
              {{ t(`mortgages.category.${category}`) }}
            </option>
          </select>
        </label>
      </div>
    </div>

    <p class="mt-4 border-t border-border-subtle pt-4 text-sm text-muted" :aria-busy="pending">
      {{ t('mortgages.loan_amount') }}
      <span class="tabular font-semibold text-ink">{{ money(loanAmount) }} {{ scenario.currency }}</span>
    </p>
  </AppCard>
</template>
