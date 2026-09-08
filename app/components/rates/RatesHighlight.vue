<script setup lang="ts">
import type { CurrencyHighlight, RateIntent, RateType } from '~/types/api'
import { formatRate, relativeTime } from '~/utils/format'

/**
 * The home page's rates teaser.
 *
 * Two levels of tab - currency, then transaction type - over a short list of
 * organizations. Both tab sets are built from what the API actually returned,
 * so a type with no rows is never offered.
 *
 * Client-side tab state rather than URL state, unlike the board: this is a
 * section of a larger page, and putting it in the URL would mean the home
 * page had a canonical per currency for content that is a teaser either way.
 * The initial tab is chosen on the server, so the first paint has real rows.
 */
const props = defineProps<{
  highlights: CurrencyHighlight[]
  intent: RateIntent
}>()

const { t, locale } = useI18n()
const localePath = useLocalePath()

const currency = ref(props.highlights[0]?.currency.code ?? '')

const active = computed(
  () => props.highlights.find(h => h.currency.code === currency.value) ?? props.highlights[0],
)

const rateType = ref<RateType>(active.value?.rate_types[0] ?? 'cash')

// Switching currency can land on a type this one does not publish - coverage
// is uneven, and KZT is cash-only. Fall back rather than showing nothing.
watch(active, (next) => {
  if (next && !next.rate_types.includes(rateType.value)) {
    rateType.value = next.rate_types[0]!
  }
})

const rows = computed(() => active.value?.rates[rateType.value] ?? [])

/** The column the visitor's intent makes the one that matters. */
const leadColumn = computed(() => (props.intent === 'sell' ? 'buy_rate' : 'sell_rate'))
</script>

<template>
  <section v-if="highlights.length > 0" id="rates" class="scroll-mt-24 py-16">
    <AppContainer>
      <div class="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 class="font-heading text-2xl font-bold lg:text-3xl">{{ t('rates.heading') }}</h2>
          <p class="mt-2 max-w-2xl text-sm text-muted">{{ t('rates.subheading') }}</p>
        </div>

        <NuxtLink
          :to="localePath(`/rates?currency=${currency}`)"
          class="text-sm font-medium text-accent-blue hover:underline"
        >
          {{ t('rates.view_all') }}
        </NuxtLink>
      </div>

      <!-- Currency tabs -->
      <div class="mt-8 flex gap-1 overflow-x-auto border-b border-border-subtle" role="tablist">
        <button
          v-for="entry in highlights"
          :key="entry.currency.code"
          type="button"
          role="tab"
          :aria-selected="entry.currency.code === currency"
          class="shrink-0 px-4 py-3 text-xs font-semibold uppercase tracking-wide transition-colors"
          :class="entry.currency.code === currency
            ? 'bg-primary text-white'
            : 'text-muted hover:text-ink'"
          @click="currency = entry.currency.code"
        >
          {{ entry.currency.code }}
        </button>
      </div>

      <div v-if="active" class="border border-t-0 border-border-subtle">
        <!-- Transaction type sub-tabs -->
        <div class="flex flex-wrap gap-2 px-6 py-4" role="tablist">
          <button
            v-for="type in active.rate_types"
            :key="type"
            type="button"
            role="tab"
            :aria-selected="type === rateType"
            class="rounded-full px-3 py-1.5 text-xs font-medium transition-colors"
            :class="type === rateType
              ? 'bg-ink text-white'
              : 'bg-surface-container text-muted hover:text-ink'"
            @click="rateType = type"
          >
            {{ t(`rates.rate_type.${type}`) }}
          </button>
        </div>

        <div class="overflow-x-auto">
          <table class="w-full min-w-[32rem] border-collapse text-left">
            <caption class="sr-only">
              {{ t('rates.highlight_caption', { code: active.currency.code }) }}
            </caption>
            <thead>
              <tr class="border-y border-border-subtle bg-surface-container-low">
                <th scope="col" class="px-6 py-3 text-sm font-medium text-muted">
                  {{ t('rates.organization') }}
                </th>
                <th scope="col" class="px-6 py-3 text-right text-sm font-medium text-muted">
                  {{ t('rates.buy') }}
                </th>
                <th scope="col" class="px-6 py-3 text-right text-sm font-medium text-muted">
                  {{ t('rates.sell') }}
                </th>
                <th scope="col" class="hidden px-6 py-3 text-right text-sm font-medium text-muted sm:table-cell">
                  {{ t('rates.updated') }}
                </th>
              </tr>
            </thead>
            <tbody>
              <tr
                v-for="rate in rows"
                :key="rate.organization.slug"
                class="border-b border-border-subtle last:border-0"
              >
                <th scope="row" class="px-6 py-3 text-base font-normal">
                  <NuxtLink
                    :to="localePath(`/organizations/${rate.organization.slug}`)"
                    class="text-ink hover:text-primary"
                  >
                    {{ rate.organization.name }}
                  </NuxtLink>
                  <AppBadge v-if="rate.rank === 1" tone="buy" class="ml-2">
                    {{ t('rates.best_badge') }}
                  </AppBadge>
                </th>
                <td
                  class="tabular px-6 py-3 text-right text-base"
                  :class="leadColumn === 'buy_rate' ? 'font-semibold text-primary' : 'text-muted'"
                >
                  {{ formatRate(rate.buy_rate) }}
                </td>
                <td
                  class="tabular px-6 py-3 text-right text-base"
                  :class="leadColumn === 'sell_rate' ? 'font-semibold text-accent-red' : 'text-muted'"
                >
                  {{ formatRate(rate.sell_rate) }}
                </td>
                <td class="hidden px-6 py-3 text-right text-xs text-subtle sm:table-cell">
                  {{ relativeTime(rate.scraped_at, locale) || '—' }}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </AppContainer>
  </section>
</template>
