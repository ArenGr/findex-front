<script setup lang="ts">
import type { Rate } from '~/types/api'
import { formatRate, relativeTime } from '~/utils/format'

const props = defineProps<{ rates: Rate[]; currencyCode: string }>()

const { t, locale } = useI18n()

/**
 * Which organization leads each column, so the two best numbers on the board
 * are visible without reading every row. Computed from the same strings the
 * API sent - no re-ranking here, the order already arrived correct.
 */
const bestBuy = computed(() =>
  props.rates.reduce<string | null>(
    (best, rate) => (best === null || Number(rate.buy_rate) > Number(best) ? rate.buy_rate : best),
    null,
  ),
)

const bestSell = computed(() =>
  props.rates.reduce<string | null>(
    (best, rate) => (best === null || Number(rate.sell_rate) < Number(best) ? rate.sell_rate : best),
    null,
  ),
)
</script>

<template>
  <div class="overflow-x-auto rounded-card border border-border-subtle">
    <table class="w-full min-w-[36rem] border-collapse text-left">
      <thead>
        <tr class="border-b border-border-subtle bg-surface-container-low">
          <th scope="col" class="px-4 py-3 text-sm font-medium text-muted">
            {{ t('rates.organization') }}
          </th>
          <th scope="col" class="px-4 py-3 text-right text-sm font-medium text-muted">
            {{ t('rates.buy') }}
          </th>
          <th scope="col" class="px-4 py-3 text-right text-sm font-medium text-muted">
            {{ t('rates.sell') }}
          </th>
          <th scope="col" class="px-4 py-3 text-right text-sm font-medium text-muted">
            {{ t('rates.updated') }}
          </th>
        </tr>
      </thead>
      <tbody>
        <tr
          v-for="rate in rates"
          :key="`${rate.organization.slug}-${rate.rate_type}`"
          class="border-b border-border-subtle last:border-0"
        >
          <th scope="row" class="px-4 py-3 text-base font-normal text-ink">
            {{ rate.organization.name }}
          </th>
          <td
            class="tabular px-4 py-3 text-right text-base"
            :class="rate.buy_rate === bestBuy ? 'font-semibold text-primary' : 'text-body-text'"
          >
            {{ formatRate(rate.buy_rate) }}
          </td>
          <td
            class="tabular px-4 py-3 text-right text-base"
            :class="rate.sell_rate === bestSell ? 'font-semibold text-accent-red' : 'text-body-text'"
          >
            {{ formatRate(rate.sell_rate) }}
          </td>
          <td class="px-4 py-3 text-right text-xs text-subtle">
            {{ relativeTime(rate.scraped_at, locale) }}
          </td>
        </tr>

        <tr v-if="rates.length === 0">
          <td colspan="4" class="px-4 py-8 text-center text-muted">
            {{ t('rates.landing.empty', { code: currencyCode }) }}
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>
