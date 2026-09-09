<script setup lang="ts">
import type { RateBoard, RateFilterOptions, RateIntent, RateSort } from '~/types/api'

/**
 * The rate board.
 *
 * Every filter lives in the URL rather than in component state. Three reasons,
 * all of which the old page also relied on: a filtered board is a link someone
 * can send, the back button behaves, and the server can render the exact view
 * that was asked for - which is the whole reason this page is not a SPA.
 */

const route = useRoute()
const router = useRouter()
const { t, locale } = useI18n()
const localePath = useLocalePath()

/** The query, normalised - empty values are absent rather than blank strings. */
const query = computed(() => {
  const q = route.query
  const value = (key: string) => (q[key] === undefined || q[key] === '' ? undefined : String(q[key]))

  return {
    currency: (value('currency') ?? 'USD').toUpperCase(),
    type: value('type') ?? 'cash',
    intent: (value('intent') ?? 'sell') as RateIntent,
    sort: value('sort'),
    dir: value('dir'),
    org_type: value('org_type'),
    organization: value('organization'),
    city: value('city'),
    q: value('q'),
    amount: value('amount'),
    open: q.open === '1' || q.open === 'true' ? '1' : undefined,
    lat: value('lat'),
    lng: value('lng'),
    page: value('page') ?? '1',
  }
})

const { data: board, error, pending } = await useApiData<RateBoard>(
  'rate-board',
  '/rates',
  () => query.value,
)

if (error.value) {
  throw createError({
    statusCode: error.value.status === 404 ? 404 : 500,
    statusMessage: error.value.message,
    fatal: true,
  })
}

// The filter lists depend only on the currency, so they are fetched under
// their own key and are not re-requested when a filter changes.
const { data: filterOptions } = await useApiData<{ data: RateFilterOptions }>(
  'rate-filters',
  '/rates/filters',
  () => ({ currency: query.value.currency }),
)

const meta = computed(() => board.value!.meta)
const pagination = computed(() => board.value!.pagination)
const hasLocation = computed(() => Boolean(query.value.lat && query.value.lng))

/**
 * Applies a change to the URL. Any change to a filter drops the page back to
 * one - staying on page three of a board that now has one page shows nothing
 * and reads as a broken site.
 */
function apply(changes: Record<string, string | boolean | undefined>) {
  const next: Record<string, string> = { ...(route.query as Record<string, string>) }

  for (const [key, value] of Object.entries(changes)) {
    if (value === undefined || value === '' || value === false) {
      delete next[key]
    }
    else {
      next[key] = value === true ? '1' : String(value)
    }
  }

  if (!('page' in changes)) {
    delete next.page
  }

  router.push({ path: route.path, query: next })
}

/**
 * Pressing a heading sorts by it. Pressing the same heading again reverses it -
 * the first press gives the direction that answers the question people are
 * actually asking of that column, which the API decides.
 */
function sortBy(column: RateSort) {
  if (meta.value.sort === column) {
    apply({ sort: column, dir: meta.value.direction === 'asc' ? 'desc' : 'asc' })
    return
  }

  apply({ sort: column, dir: undefined })
}

const locating = ref(false)
const locationError = ref('')

/**
 * Sharing a location is a statement of intent, so it also picks the sort - the
 * API does that part. Coordinates go in the URL at five decimal places, which
 * is about eleven metres: enough for "which branch is closest" and short enough
 * that the link stays readable.
 */
function findNearby() {
  if (!import.meta.client || !navigator.geolocation) {
    locationError.value = t('rates.location_unsupported')
    return
  }

  locating.value = true
  locationError.value = ''

  navigator.geolocation.getCurrentPosition(
    (position) => {
      locating.value = false
      apply({
        lat: position.coords.latitude.toFixed(5),
        lng: position.coords.longitude.toFixed(5),
      })
    },
    () => {
      locating.value = false
      locationError.value = t('rates.location_denied')
    },
    { timeout: 10_000 },
  )
}

function reset() {
  router.push({ path: route.path, query: { currency: query.value.currency } })
}

useFindexSeo({
  title: t('rates.board.heading', { code: query.value.currency }),
  description: t('rates.board.meta', {
    code: query.value.currency,
    count: meta.value.market.organizations,
  }),
  path: '/rates',
  // Every filter combination is a distinct URL a crawler can reach, and they
  // are all the same page with the same content. useFindexSeo emits a
  // canonical pointing at the clean path, so they do not compete.
})
</script>

<template>
  <div>
    <PageHero
      :title="t('rates.board.heading', { code: query.currency })"
      :subtitle="t('rates.board.subheading', {
        code: query.currency,
        count: meta.market.organizations,
      })"
    >
      <!-- Buying or selling is the question the whole board answers, so the
           switch belongs with the sentence that poses it rather than above
           the table it happens to reorder. -->
      <IntentToggle
        :model-value="meta.intent"
        :currency-code="query.currency"
        @update:model-value="apply({ intent: $event, sort: undefined, dir: undefined })"
      />
    </PageHero>

    <AppContainer class="pt-9 pb-12">
      <!-- Said once about the board rather than repeated on every row. -->
      <div
        v-if="meta.market.all_stale && meta.market.rates > 0"
        class="rounded-card border border-accent-yellow/40 bg-accent-yellow/10 px-4 py-3 text-sm text-ink"
      >
        {{ t('rates.stale_notice') }}
      </div>

      <section class="mt-8 first:mt-0">
        <h2 class="sr-only">{{ t('rates.summary_heading') }}</h2>
        <MarketSummary
          :market="meta.market"
          :intent="meta.intent"
          :currency-code="query.currency"
          :amount="meta.amount"
        />
      </section>

      <section class="mt-8">
        <h2 class="sr-only">{{ t('rates.filters_heading') }}</h2>
        <BoardFilters
          v-if="filterOptions"
          :options="filterOptions.data"
          :available-rate-types="meta.available_rate_types"
          :currency="query.currency"
          :rate-type="meta.rate_type"
          :org-type="query.org_type ?? ''"
          :organization="query.organization ?? ''"
          :city="query.city ?? ''"
          :open-now="query.open === '1'"
          :search="query.q ?? ''"
          :amount="query.amount ?? ''"
          @change="apply"
          @locate="findNearby"
          @reset="reset"
        />

        <p v-if="locating" class="mt-2 text-sm text-muted">{{ t('rates.locating') }}</p>
        <p v-if="locationError" class="mt-2 text-sm text-accent-red">{{ locationError }}</p>
      </section>

      <section class="mt-6" :aria-busy="pending">
        <h2 class="sr-only">{{ t('rates.table_heading') }}</h2>

        <BoardTable
          v-if="board!.data.length > 0"
          :rates="board!.data"
          :intent="meta.intent"
          :sort="meta.sort"
          :direction="meta.direction"
          :currency-code="query.currency"
          :amount="meta.amount"
          :has-location="hasLocation"
          @sort="sortBy"
        />

        <!-- An empty board is never a dead end: the API names a rate type that
             does have rows, so the way out is one click. -->
        <AppCard v-else class="text-center">
          <p class="text-base text-muted">
            {{ meta.is_narrowed ? t('rates.empty_filtered') : t('rates.empty', { code: query.currency }) }}
          </p>

          <div class="mt-4 flex flex-wrap justify-center gap-3">
            <AppButton v-if="meta.is_narrowed" variant="secondary" size="sm" @click="reset">
              {{ t('rates.reset') }}
            </AppButton>

            <AppButton
              v-if="meta.suggested_rate_type"
              size="sm"
              @click="apply({ type: meta.suggested_rate_type })"
            >
              {{ t('rates.try_type', { type: t(`rates.rate_type.${meta.suggested_rate_type}`) }) }}
            </AppButton>
          </div>
        </AppCard>
      </section>

      <nav
        v-if="pagination.last_page > 1"
        class="mt-6 flex items-center justify-between"
        :aria-label="t('rates.pagination_label')"
      >
        <AppButton
          variant="secondary"
          size="sm"
          :disabled="pagination.page <= 1"
          @click="apply({ page: String(pagination.page - 1) })"
        >
          {{ t('rates.pagination_previous') }}
        </AppButton>

        <span class="text-sm text-muted">
          {{ t('rates.pagination_position', { page: pagination.page, of: pagination.last_page }) }}
        </span>

        <AppButton
          variant="secondary"
          size="sm"
          :disabled="pagination.page >= pagination.last_page"
          @click="apply({ page: String(pagination.page + 1) })"
        >
          {{ t('rates.pagination_next') }}
        </AppButton>
      </nav>

      <!-- The official reference rate, kept apart from the board: it is
           published for information, not a counter anyone can walk up to. -->
      <AppCard v-if="meta.central_bank" class="mt-6">
        <p class="text-sm text-muted">
          {{ t('rates.central_bank_reference', {
            code: query.currency,
            rate: meta.central_bank.buy_rate,
          }) }}
        </p>
      </AppCard>

      <p class="mt-6 max-w-[70ch] text-xs text-subtle">{{ t('rates.disclaimer') }}</p>

      <p class="mt-4 text-sm">
        <NuxtLink :to="localePath(`/rates/${query.currency.toLowerCase()}`)" class="text-accent-blue hover:underline">
          {{ t('rates.landing.compare_all', { code: query.currency }) }}
        </NuxtLink>
      </p>
    </AppContainer>
  </div>
</template>
