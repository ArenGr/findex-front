<script setup lang="ts">
import type { TravelOfferList, TravelProgress, TravelRequest } from '~/types/api'

/**
 * A traveller's own request.
 *
 * Reached with the token issued when it was filed, or by the account that owns
 * it. The token travels in the URL because that is what a guest was emailed;
 * the page passes it to the API and never renders it.
 */
const route = useRoute()
const { t, locale } = useI18n()
const localePath = useLocalePath()

const id = computed(() => String(route.params.id))
const token = computed(() => (route.query.token ? String(route.query.token) : undefined))

const { data, error } = await useApiData<{
  data: TravelRequest
  meta: { offers_available: boolean, progress: TravelProgress }
}>(
  `travel-request-${id.value}`,
  `/travel/requests/${id.value}`,
  () => ({ token: token.value }),
)

if (error.value) {
  throw createError({
    statusCode: error.value.status === 404 ? 404 : 500,
    statusMessage: error.value.message,
    fatal: true,
  })
}

const trip = computed(() => data.value!.data)
const progress = computed(() => data.value!.meta.progress)

const { data: offers, refresh: refreshOffers } = await useApiData<TravelOfferList>(
  `travel-offers-${id.value}`,
  `/travel/requests/${id.value}/offers`,
  () => ({ token: token.value }),
)

const api = useApi()
const choosing = ref(false)

async function choose(offerId: number) {
  choosing.value = true

  try {
    await api.post(`/travel/requests/${id.value}/offers/${offerId}/select`, {})
    await refreshOffers()
  }
  finally {
    choosing.value = false
  }
}

const dateOf = (iso: string | null) =>
  iso ? new Date(iso).toLocaleDateString(locale.value, { day: 'numeric', month: 'long', year: 'numeric' }) : '—'

useFindexSeo({
  title: t('travel.status_title'),
  description: t('travel.status_meta'),
  path: `/tourism/${id.value}`,
  // One person's trip, reachable only with its key. Nothing here belongs in
  // an index.
  noindex: true,
})
</script>

<template>
  <AppContainer class="py-12">
    <div class="mx-auto max-w-2xl">
      <div
        class="rounded-card px-5 py-4"
        :class="trip.is_open ? 'bg-primary/10 text-primary-dark' : 'bg-surface-container text-muted'"
      >
        <h1 class="text-lg font-semibold">
          {{ trip.is_open ? t('travel.status_open_heading') : t('travel.status_closed_heading') }}
        </h1>
        <p class="mt-1 text-sm">
          {{ trip.is_open
            ? t('travel.status_open_body', { date: dateOf(trip.expires_at) })
            : t('travel.status_closed_body') }}
        </p>
      </div>

      <AppCard class="mt-6">
        <h2 class="text-base font-semibold">{{ t('travel.summary_heading') }}</h2>

        <dl class="mt-4 flex flex-col gap-3 text-sm">
          <div class="flex items-baseline justify-between gap-4">
            <dt class="text-muted">{{ t('travel.destinations') }}</dt>
            <dd class="text-right text-ink">
              {{ trip.destinations.length > 0 ? trip.destinations.join(', ') : t('travel.open_to_suggestions') }}
            </dd>
          </div>
          <div class="flex items-baseline justify-between gap-4">
            <dt class="text-muted">{{ t('travel.dates') }}</dt>
            <dd class="text-right text-ink">
              {{ dateOf(trip.check_in) }} – {{ dateOf(trip.check_out) }}
              <span class="text-subtle">({{ t('travel.nights_n', { count: trip.nights }) }})</span>
            </dd>
          </div>
          <div class="flex items-baseline justify-between gap-4">
            <dt class="text-muted">{{ t('travel.travellers') }}</dt>
            <dd class="text-right text-ink">{{ trip.party_size }}</dd>
          </div>
          <div v-if="trip.departure_location" class="flex items-baseline justify-between gap-4">
            <dt class="text-muted">{{ t('travel.departure') }}</dt>
            <dd class="text-right text-ink">{{ trip.departure_location }}</dd>
          </div>
        </dl>
      </AppCard>

      <!-- What the market did. "Two agencies answered and one declined" is a
           different message from "nothing yet", and only one of them is worth
           waiting on. -->
      <AppCard class="mt-6">
        <h2 class="text-base font-semibold">{{ t('travel.progress_heading') }}</h2>
        <dl class="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div v-for="key in (['contacted', 'viewed', 'answered', 'declined'] as const)" :key="key">
            <dt class="text-xs text-muted">{{ t(`travel.progress_${key}`) }}</dt>
            <dd class="tabular text-xl font-semibold text-ink">{{ progress[key] }}</dd>
          </div>
        </dl>
      </AppCard>

      <section class="mt-8">
        <h2 class="text-xl font-bold">
          {{ t('travel.offers_heading', { count: offers?.meta.count ?? 0 }) }}
        </h2>

        <div v-if="(offers?.data.length ?? 0) > 0" class="mt-4 grid gap-4 sm:grid-cols-2">
          <OfferCard
            v-for="offer in offers!.data"
            :key="offer.id"
            :offer="offer"
            :can-select="trip.is_open && !choosing"
            @select="choose"
          />
        </div>

        <AppCard v-else class="mt-4 text-center">
          <p class="text-base text-muted">
            {{ progress.contacted > 0 ? t('travel.offers_pending') : t('travel.offers_none_sent') }}
          </p>
        </AppCard>
      </section>

      <p class="mt-8 text-center text-sm">
        <NuxtLink :to="localePath('/tourism')" class="text-accent-blue hover:underline">
          {{ t('travel.new_request') }}
        </NuxtLink>
      </p>
    </div>
  </AppContainer>
</template>
