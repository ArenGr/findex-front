<script setup lang="ts">
import type { Currency, Organization } from '~/types/api'
import { formatRate } from '~/utils/format'

interface Comparison {
  data: {
    organizations: Organization[]
    currencies: Currency[]
    /** rates[slug][code] - a missing entry is a currency they do not quote. */
    rates: Record<string, Record<string, {
      buy_rate: string
      sell_rate: string
      scraped_at: string | null
    }>>
    leaders: Record<string, { buy: string | null, sell: string | null }>
  }
  meta: { requested: string[], missing: string[], max: number }
}

const route = useRoute()
const { t } = useI18n()
const localePath = useLocalePath()
const { clear } = useCompare()

const slugs = computed(() => String(route.query.orgs ?? '').split(',').filter(Boolean))

const { data } = await useApiData<Comparison>(
  'compare',
  '/organizations/compare',
  () => ({ slugs: slugs.value.join(',') }),
)

const organizations = computed(() => data.value?.data.organizations ?? [])
const currencies = computed(() => data.value?.data.currencies ?? [])
const rates = computed(() => data.value?.data.rates ?? {})
const leaders = computed(() => data.value?.data.leaders ?? {})
const missing = computed(() => data.value?.meta.missing ?? [])

const cell = (slug: string, code: string) => rates.value[slug]?.[code] ?? null

useFindexSeo({
  title: t('organizations.compare_title'),
  description: t('organizations.compare_meta'),
  path: '/compare',
  /*
   * Never indexed. The content is whatever two or three organizations happen
   * to be in one visitor's shortlist, so every visit is a different page at
   * effectively the same URL - nothing a search engine should be holding.
   */
  noindex: true,
})
</script>

<template>
  <AppContainer class="py-10 pb-28">
    <h1 class="text-3xl font-bold">{{ t('organizations.compare_title') }}</h1>

    <p v-if="missing.length > 0" class="mt-4 rounded-card bg-accent-yellow/10 px-4 py-3 text-sm text-ink">
      {{ t('organizations.compare_missing', { slugs: missing.join(', ') }) }}
    </p>

    <div v-if="organizations.length >= 2" class="mt-8 overflow-x-auto rounded-card border border-border-subtle">
      <table class="w-full min-w-[36rem] border-collapse text-left">
        <caption class="sr-only">{{ t('organizations.compare_caption') }}</caption>
        <thead>
          <tr class="border-b border-border-subtle bg-surface-container-low">
            <th scope="col" class="px-4 py-3 text-sm font-medium text-muted">
              {{ t('rates.currency_label') }}
            </th>
            <th
              v-for="organization in organizations"
              :key="organization.slug"
              scope="col"
              class="px-4 py-3 text-sm font-semibold text-ink"
            >
              <NuxtLink
                :to="localePath(`/organizations/${organization.slug}`)"
                class="hover:text-primary"
              >{{ organization.name }}</NuxtLink>
              <span class="mt-1 block">
                <StarRating :rating="organization.rating ?? null" :count="organization.reviews_count" size="sm" />
              </span>
            </th>
          </tr>
        </thead>

        <tbody>
          <template v-for="currency in currencies" :key="currency.code">
            <tr class="border-b border-border-subtle">
              <th scope="row" class="px-4 py-3 text-base font-normal text-ink">
                {{ currency.code }}
                <span class="block text-xs text-subtle">{{ t('rates.buy') }}</span>
              </th>
              <td
                v-for="organization in organizations"
                :key="organization.slug"
                class="tabular px-4 py-3 text-base"
                :class="leaders[currency.code]?.buy === organization.slug
                  ? 'font-semibold text-primary'
                  : 'text-body-text'"
              >
                {{ cell(organization.slug, currency.code)
                  ? formatRate(cell(organization.slug, currency.code)!.buy_rate)
                  : '—' }}
              </td>
            </tr>

            <tr class="border-b border-border-subtle last:border-0">
              <th scope="row" class="px-4 py-3 text-base font-normal text-ink">
                {{ currency.code }}
                <span class="block text-xs text-subtle">{{ t('rates.sell') }}</span>
              </th>
              <td
                v-for="organization in organizations"
                :key="organization.slug"
                class="tabular px-4 py-3 text-base"
                :class="leaders[currency.code]?.sell === organization.slug
                  ? 'font-semibold text-accent-red'
                  : 'text-body-text'"
              >
                {{ cell(organization.slug, currency.code)
                  ? formatRate(cell(organization.slug, currency.code)!.sell_rate)
                  : '—' }}
              </td>
            </tr>
          </template>
        </tbody>
      </table>
    </div>

    <AppCard v-else class="mt-8 text-center">
      <p class="text-base text-muted">{{ t('organizations.compare_need_two') }}</p>
      <AppButton class="mt-4" variant="secondary" size="sm" :as="'a'" :href="localePath('/organizations')">
        {{ t('organizations.heading') }}
      </AppButton>
    </AppCard>

    <p class="mt-6 max-w-[70ch] text-xs text-subtle">{{ t('organizations.compare_note') }}</p>

    <button
      v-if="organizations.length > 0"
      type="button"
      class="mt-4 text-sm text-muted hover:text-ink"
      @click="clear"
    >{{ t('organizations.compare_clear') }}</button>
  </AppContainer>
</template>
