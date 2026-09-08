<script setup lang="ts">
import type { TravelRequest } from '~/types/api'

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

const { data, error } = await useApiData<{ data: TravelRequest, meta: { offers_available: boolean } }>(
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

      <!-- Offers are the next step of the migration. The page asks the API
           rather than assuming, so it starts working when they land. -->
      <AppCard v-if="!data!.meta.offers_available" class="mt-6 text-center">
        <p class="text-base text-muted">{{ t('travel.offers_pending') }}</p>
      </AppCard>

      <p class="mt-8 text-center text-sm">
        <NuxtLink :to="localePath('/tourism')" class="text-accent-blue hover:underline">
          {{ t('travel.new_request') }}
        </NuxtLink>
      </p>
    </div>
  </AppContainer>
</template>
