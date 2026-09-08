<script setup lang="ts">
import type { MortgageBadge } from '~/types/api'

/**
 * Why a row is where it is.
 *
 * A comparison table that shows a rate without saying what kind of rate it is
 * invites the wrong choice - "rate_only" in particular means the figure is a
 * headline that excludes fees and insurance, which is exactly the comparison
 * this page exists to prevent.
 */
defineProps<{ badges: MortgageBadge[] }>()

const { t } = useI18n()

const tone = (badge: MortgageBadge) => ({
  rate_only: 'accent',
  rate_varies: 'neutral',
  floating: 'neutral',
  subsidy: 'buy',
  promo: 'buy',
  promo_expired: 'sell',
  stale: 'sell',
} as const)[badge] ?? 'neutral'
</script>

<template>
  <span v-if="badges.length > 0" class="inline-flex flex-wrap gap-1">
    <AppBadge
      v-for="badge in badges"
      :key="badge"
      :tone="tone(badge)"
      :title="t(`mortgages.badge_hint.${badge}`)"
    >{{ t(`mortgages.badge.${badge}`) }}</AppBadge>
  </span>
</template>
