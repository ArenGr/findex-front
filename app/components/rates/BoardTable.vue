<script setup lang="ts">
import type { BoardRate, RateIntent, RateSort, SortDirection } from '~/types/api'
import { formatAmount, formatDistance, formatRate, relativeTime } from '~/utils/format'

const props = defineProps<{
  rates: BoardRate[]
  intent: RateIntent
  sort: RateSort
  direction: SortDirection
  currencyCode: string
  amount: string | null
  hasLocation: boolean
}>()

defineEmits<{ sort: [RateSort] }>()

const { t, locale } = useI18n()

/**
 * The rate that answers the visitor's intent gets the emphasis; the other is
 * still shown, because people do check both, but it does not compete for
 * attention. Green for the buy side and red for the sell side is the
 * convention every currency board in the country uses.
 */
const leadColumn = computed(() => (props.intent === 'sell' ? 'buy_rate' : 'sell_rate'))
</script>

<template>
  <div class="overflow-x-auto rounded-card border border-border-subtle">
    <table class="w-full min-w-[46rem] border-collapse text-left">
      <caption class="sr-only">{{ t('rates.table_caption', { code: currencyCode }) }}</caption>
      <thead>
        <tr class="border-b border-border-subtle bg-surface-container-low">
          <th scope="col" class="px-4 py-3 text-sm font-medium text-muted">#</th>

          <SortHeading
            column="name" :active="sort === 'name'" :direction="direction" @sort="$emit('sort', $event)"
          >{{ t('rates.organization') }}</SortHeading>

          <SortHeading
            column="buy" align="right" :active="sort === 'buy' || (sort === 'best' && intent === 'sell')"
            :direction="direction" @sort="$emit('sort', $event)"
          >{{ t('rates.buy') }}</SortHeading>

          <SortHeading
            column="sell" align="right" :active="sort === 'sell' || (sort === 'best' && intent === 'buy')"
            :direction="direction" @sort="$emit('sort', $event)"
          >{{ t('rates.sell') }}</SortHeading>

          <SortHeading
            column="spread" align="right" :active="sort === 'spread'"
            :direction="direction" @sort="$emit('sort', $event)"
          >{{ t('rates.spread') }}</SortHeading>

          <th v-if="amount" scope="col" class="px-4 py-3 text-right text-sm font-medium text-muted">
            {{ t(intent === 'sell' ? 'rates.you_receive' : 'rates.you_pay_total') }}
          </th>

          <SortHeading
            v-if="hasLocation" column="distance" align="right" :active="sort === 'distance'"
            :direction="direction" @sort="$emit('sort', $event)"
          >{{ t('rates.distance') }}</SortHeading>

          <SortHeading
            column="updated" align="right" :active="sort === 'updated'"
            :direction="direction" @sort="$emit('sort', $event)"
          >{{ t('rates.updated') }}</SortHeading>
        </tr>
      </thead>

      <tbody>
        <tr
          v-for="rate in rates"
          :key="rate.organization.slug"
          class="border-b border-border-subtle last:border-0"
          :class="rate.rank === 1 && 'bg-primary/[0.04]'"
        >
          <td class="tabular px-4 py-3 text-sm">
            <AppBadge v-if="rate.rank === 1" tone="buy">{{ t('rates.best_badge') }}</AppBadge>
            <span v-else class="text-subtle">{{ rate.rank }}</span>
          </td>

          <th scope="row" class="px-4 py-3 text-base font-normal">
            <span class="text-ink">{{ rate.organization.name }}</span>

            <span v-if="rate.organization.type === 'exchange'" class="ml-2">
              <AppBadge>{{ t('rates.market_exchange') }}</AppBadge>
            </span>

            <!-- Three states: open, shut, and no hours on file. The third
                 says nothing rather than guessing. -->
            <span
              v-if="rate.branch?.is_open !== null && rate.branch"
              class="ml-2 text-xs"
              :class="rate.branch.is_open ? 'text-primary' : 'text-muted'"
            >{{ rate.branch.is_open ? t('rates.open_now') : t('rates.closed') }}</span>

            <a
              v-if="rate.branch?.directions_url"
              :href="rate.branch.directions_url"
              target="_blank"
              rel="noopener noreferrer"
              class="mt-0.5 block text-xs text-accent-blue hover:underline"
            >{{ rate.branch.name }} · {{ t('rates.directions') }}</a>
          </th>

          <td
            class="tabular px-4 py-3 text-right text-base"
            :class="leadColumn === 'buy_rate' ? 'font-semibold text-primary' : 'text-muted'"
          >{{ formatRate(rate.buy_rate) }}</td>

          <td
            class="tabular px-4 py-3 text-right text-base"
            :class="leadColumn === 'sell_rate' ? 'font-semibold text-accent-red' : 'text-muted'"
          >{{ formatRate(rate.sell_rate) }}</td>

          <td class="tabular px-4 py-3 text-right text-sm text-muted">{{ formatRate(rate.spread) }}</td>

          <td v-if="amount" class="tabular px-4 py-3 text-right text-base font-medium text-ink">
            {{ formatAmount(rate.converted, locale) }}
          </td>

          <td v-if="hasLocation" class="tabular px-4 py-3 text-right text-sm text-muted">
            {{ formatDistance(rate.distance_km, locale) || '—' }}
          </td>

          <td class="px-4 py-3 text-right text-xs" :class="rate.is_stale ? 'text-accent-red' : 'text-subtle'">
            {{ relativeTime(rate.scraped_at, locale) || '—' }}
            <span v-if="rate.changed_at" class="mt-0.5 block text-subtle">
              {{ t('rates.unchanged_since', { time: relativeTime(rate.changed_at, locale) }) }}
            </span>
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>
