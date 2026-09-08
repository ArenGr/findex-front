<script setup lang="ts">
import type { RateFilterOptions, RateType } from '~/types/api'

/**
 * Every control the board can be narrowed by.
 *
 * Each list comes from the API, built from rows that actually exist - the
 * coverage is genuinely uneven, and a filter with nothing behind it is a dead
 * end. A list that comes back empty hides its control entirely rather than
 * rendering an empty select.
 */
const props = defineProps<{
  options: RateFilterOptions
  availableRateTypes: RateType[]
  currency: string
  rateType: RateType
  orgType: string
  organization: string
  city: string
  openNow: boolean
  search: string
  amount: string
}>()

const emit = defineEmits<{
  change: [Partial<Record<string, string | boolean>>]
  locate: []
  reset: []
}>()

const { t } = useI18n()

const hasCities = computed(() => props.options.cities.length > 0)
const hasOrgTypes = computed(() => props.options.organization_types.length > 1)
</script>

<template>
  <div class="flex flex-wrap items-end gap-3">
    <label class="flex flex-col gap-1">
      <span class="text-xs font-medium text-muted">{{ t('rates.currency_label') }}</span>
      <select
        class="rounded-card border border-border-subtle bg-surface px-3 py-2 text-sm"
        :value="currency"
        @change="emit('change', { currency: ($event.target as HTMLSelectElement).value })"
      >
        <option v-for="c in options.currencies" :key="c.code" :value="c.code">
          {{ c.code }} — {{ c.name }}
        </option>
      </select>
    </label>

    <label class="flex flex-col gap-1">
      <span class="text-xs font-medium text-muted">{{ t('rates.type_label') }}</span>
      <select
        class="rounded-card border border-border-subtle bg-surface px-3 py-2 text-sm"
        :value="rateType"
        @change="emit('change', { type: ($event.target as HTMLSelectElement).value })"
      >
        <option v-for="type in availableRateTypes" :key="type" :value="type">
          {{ t(`rates.rate_type.${type}`) }}
        </option>
      </select>
    </label>

    <label v-if="hasOrgTypes" class="flex flex-col gap-1">
      <span class="text-xs font-medium text-muted">{{ t('rates.market_label') }}</span>
      <select
        class="rounded-card border border-border-subtle bg-surface px-3 py-2 text-sm"
        :value="orgType"
        @change="emit('change', { org_type: ($event.target as HTMLSelectElement).value })"
      >
        <option value="">{{ t('rates.market_all') }}</option>
        <option v-for="type in options.organization_types" :key="type" :value="type">
          {{ t(`rates.markets.${type}`) }}
        </option>
      </select>
    </label>

    <label v-if="hasCities" class="flex flex-col gap-1">
      <span class="text-xs font-medium text-muted">{{ t('rates.city_label') }}</span>
      <select
        class="rounded-card border border-border-subtle bg-surface px-3 py-2 text-sm"
        :value="city"
        @change="emit('change', { city: ($event.target as HTMLSelectElement).value })"
      >
        <option value="">{{ t('rates.city_all') }}</option>
        <option v-for="name in options.cities" :key="name" :value="name">{{ name }}</option>
      </select>
    </label>

    <label class="flex flex-col gap-1">
      <span class="text-xs font-medium text-muted">{{ t('rates.search_label') }}</span>
      <input
        type="search"
        class="rounded-card border border-border-subtle bg-surface px-3 py-2 text-sm"
        :placeholder="t('rates.search_placeholder')"
        :value="search"
        @input="emit('change', { q: ($event.target as HTMLInputElement).value })"
      >
    </label>

    <label class="flex flex-col gap-1">
      <span class="text-xs font-medium text-muted">{{ t('rates.amount_label') }}</span>
      <input
        type="number"
        inputmode="decimal"
        min="0"
        class="w-36 rounded-card border border-border-subtle bg-surface px-3 py-2 text-sm"
        :placeholder="t('rates.amount_placeholder')"
        :value="amount"
        @input="emit('change', { amount: ($event.target as HTMLInputElement).value })"
      >
    </label>

    <label class="flex items-center gap-2 py-2">
      <input
        type="checkbox"
        class="size-4 rounded border-border-subtle text-primary"
        :checked="openNow"
        @change="emit('change', { open: ($event.target as HTMLInputElement).checked })"
      >
      <span class="text-sm text-body-text">{{ t('rates.open_now') }}</span>
    </label>

    <AppButton variant="secondary" size="sm" @click="emit('locate')">
      {{ t('rates.find_nearby') }}
    </AppButton>

    <AppButton variant="ghost" size="sm" @click="emit('reset')">
      {{ t('rates.reset') }}
    </AppButton>
  </div>
</template>
