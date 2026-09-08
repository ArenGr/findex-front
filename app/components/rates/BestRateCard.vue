<script setup lang="ts">
import type { Rate } from '~/types/api'
import { formatRate } from '~/utils/format'

defineProps<{
  heading: string
  rate: Rate | null
  /** Which side of the board this is, which decides the colour. */
  side: 'buy' | 'sell'
  caption: string
}>()
</script>

<template>
  <AppCard v-if="rate">
    <h2 class="text-sm font-medium text-muted">{{ heading }}</h2>
    <p
      class="tabular mt-2 text-3xl font-bold"
      :class="side === 'buy' ? 'text-primary' : 'text-accent-red'"
    >
      {{ formatRate(side === 'buy' ? rate.buy_rate : rate.sell_rate) }}
      <span class="text-base font-normal text-muted">AMD</span>
    </p>
    <p class="mt-1 text-sm text-muted">{{ caption }}</p>
    <p class="mt-3 text-base text-ink">{{ rate.organization.name }}</p>
  </AppCard>
</template>
