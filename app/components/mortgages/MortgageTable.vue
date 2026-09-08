<script setup lang="ts">
import type { RankedMortgage } from '~/types/api'
import { formatAmount, formatRate } from '~/utils/format'

/**
 * The ranked offers.
 *
 * Order, eligibility and every figure arrive already decided - this draws
 * them. The rank number is the position the API returned, not one worked out
 * here, so it means the same thing as everywhere else on the site.
 */
defineProps<{ offers: RankedMortgage[], currency: string }>()

const { t, locale } = useI18n()
</script>

<template>
  <div class="overflow-x-auto rounded-card border border-border-subtle">
    <table class="w-full min-w-[46rem] border-collapse text-left">
      <caption class="sr-only">{{ t('mortgages.table_caption') }}</caption>
      <thead>
        <tr class="border-b border-border-subtle bg-surface-container-low">
          <th scope="col" class="px-4 py-3 text-sm font-medium text-muted">#</th>
          <th scope="col" class="px-4 py-3 text-sm font-medium text-muted">{{ t('rates.organization') }}</th>
          <th scope="col" class="px-4 py-3 text-right text-sm font-medium text-muted">
            {{ t('mortgages.rate_column') }}
          </th>
          <th scope="col" class="px-4 py-3 text-right text-sm font-medium text-muted">
            {{ t('mortgages.monthly_column') }}
          </th>
          <th scope="col" class="hidden px-4 py-3 text-right text-sm font-medium text-muted lg:table-cell">
            {{ t('mortgages.total_column') }}
          </th>
          <th scope="col" class="hidden px-4 py-3 text-right text-sm font-medium text-muted sm:table-cell">
            {{ t('mortgages.down_column') }}
          </th>
        </tr>
      </thead>

      <tbody>
        <tr
          v-for="(offer, index) in offers"
          :key="offer.organization.slug + offer.rate_type"
          class="border-b border-border-subtle last:border-0"
          :class="index === 0 && 'bg-primary/[0.04]'"
        >
          <td class="tabular px-4 py-3 text-sm">
            <AppBadge v-if="index === 0" tone="buy">{{ t('mortgages.best_badge') }}</AppBadge>
            <span v-else class="text-subtle">{{ index + 1 }}</span>
          </td>

          <th scope="row" class="px-4 py-3 text-base font-normal">
            <NuxtLink
              :to="$localePath(`/organizations/${offer.organization.slug}`)"
              class="text-ink hover:text-primary"
            >{{ offer.organization.name }}</NuxtLink>

            <span class="mt-1 block">
              <MortgageBadges :badges="offer.badges" />
            </span>
          </th>

          <td class="tabular px-4 py-3 text-right">
            <span class="text-base font-semibold text-ink">{{ formatRate(offer.effective_rate) }}%</span>
            <span class="mt-0.5 block text-xs text-subtle">
              {{ t(`mortgages.basis.${offer.rate_basis}`) }}
            </span>
          </td>

          <td class="tabular px-4 py-3 text-right text-base font-medium text-ink">
            {{ formatAmount(offer.monthly_payment, locale) }}
          </td>

          <td class="tabular hidden px-4 py-3 text-right text-sm text-muted lg:table-cell">
            {{ formatAmount(offer.total_cost, locale) }}
          </td>

          <td class="tabular hidden px-4 py-3 text-right text-sm text-muted sm:table-cell">
            {{ offer.min_down_payment_percent ? `${formatRate(offer.min_down_payment_percent, 0)}%` : '—' }}
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>
