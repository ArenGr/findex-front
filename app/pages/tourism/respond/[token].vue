<script setup lang="ts">
import type { PartnerResponseView } from '~/types/api'
import { FindexApiError } from '~/composables/useApi'

/**
 * The agency's page, reached with a token and no account.
 *
 * Agencies are small businesses whose staff change; requiring a login before
 * they can answer a lead is how a marketplace ends up with leads nobody
 * answers. Everything here is scoped to one request and one agency.
 */
const route = useRoute()
const { t, locale } = useI18n()
const api = useApi()

const token = computed(() => String(route.params.token))

const { data, error, refresh } = await useApiData<PartnerResponseView>(
  `partner-response-${token.value}`,
  `/travel/respond/${token.value}`,
)

if (error.value) {
  throw createError({
    statusCode: error.value.status === 404 ? 404 : 500,
    statusMessage: error.value.message,
    fatal: true,
  })
}

const view = computed(() => data.value!.data)
const meta = computed(() => data.value!.meta)
const trip = computed(() => view.value.trip)

interface DraftOption {
  id?: number
  price_amount: string
  price_currency: string
  offered_hotel_name: string
  hotel_stars: string
  flight_included: boolean
  meal_plan: string
  transfer_included: boolean
  insurance_included: boolean
  inclusions: string
}

const blank = (): DraftOption => ({
  price_amount: '',
  price_currency: meta.value.currencies[0] ?? 'AMD',
  offered_hotel_name: '',
  hotel_stars: '',
  flight_included: true,
  meal_plan: 'breakfast',
  transfer_included: false,
  insurance_included: false,
  inclusions: '',
})

// Seeded from whatever the agency already offered, so revising is editing
// rather than retyping.
const options = ref<DraftOption[]>(
  view.value.offer.suggestions.length > 0
    ? view.value.offer.suggestions.map(s => ({
        id: s.id,
        price_amount: String(Number(s.price_amount)),
        price_currency: s.price_currency,
        offered_hotel_name: s.offered_hotel_name ?? '',
        hotel_stars: s.hotel_stars ? String(s.hotel_stars) : '',
        flight_included: s.flight_included ?? true,
        meal_plan: s.meal_plan ?? 'breakfast',
        transfer_included: s.transfer_included ?? false,
        insurance_included: s.insurance_included ?? false,
        inclusions: s.inclusions ?? '',
      }))
    : [blank()],
)

const form = reactive({
  reply_text: view.value.offer.reply_text ?? '',
  contact_phone: view.value.offer.contact.phone ?? '',
  contact_whatsapp: view.value.offer.contact.whatsapp ?? '',
  valid_until: '',
})

const submitting = ref(false)
const errors = ref<Record<string, string>>({})
const failure = ref('')
const sent = ref(false)

const dateOf = (iso: string | null) =>
  iso ? new Date(iso).toLocaleDateString(locale.value, { day: 'numeric', month: 'long', year: 'numeric' }) : '—'

function addOption() {
  if (options.value.length < meta.value.max_suggestions) options.value.push(blank())
}

function removeOption(index: number) {
  options.value.splice(index, 1)
  if (options.value.length === 0) options.value.push(blank())
}

async function submit() {
  submitting.value = true
  errors.value = {}
  failure.value = ''
  sent.value = false

  try {
    await api.post(`/travel/respond/${token.value}`, {
      reply_text: form.reply_text || undefined,
      contact_phone: form.contact_phone || undefined,
      contact_whatsapp: form.contact_whatsapp || undefined,
      valid_until: form.valid_until || undefined,
      suggestions: options.value.map(option => ({
        id: option.id,
        price_amount: Number(option.price_amount),
        price_currency: option.price_currency,
        offered_hotel_name: option.offered_hotel_name || undefined,
        hotel_stars: option.hotel_stars ? Number(option.hotel_stars) : undefined,
        flight_included: option.flight_included,
        meal_plan: option.meal_plan,
        transfer_included: option.transfer_included,
        insurance_included: option.insurance_included,
        inclusions: option.inclusions || undefined,
      })),
    })

    sent.value = true
    await refresh()
  }
  catch (caught) {
    // A 422 arrives in two shapes: per-field errors, or a domain refusal with
    // a code and none. Both have to reach the agency.
    const fields = caught instanceof FindexApiError ? (caught.errors ?? {}) : {}

    if (caught instanceof FindexApiError && Object.keys(fields).length > 0) {
      errors.value = Object.fromEntries(
        Object.entries(fields).map(([field, messages]) => [field, messages[0]!]),
      )
    }
    else if (caught instanceof FindexApiError) {
      failure.value = caught.message
    }
    else {
      failure.value = t('errors.network')
    }
  }
  finally {
    submitting.value = false
  }
}

async function decline() {
  submitting.value = true

  try {
    await api.post(`/travel/respond/${token.value}/decline`, {})
    await refresh()
  }
  catch (caught) {
    failure.value = caught instanceof FindexApiError ? caught.message : t('errors.network')
  }
  finally {
    submitting.value = false
  }
}

useFindexSeo({
  title: t('travel.respond_title'),
  description: t('travel.respond_meta'),
  path: `/tourism/respond/${token.value}`,
  // One agency's private link to one lead.
  noindex: true,
})
</script>

<template>
  <AppContainer class="py-12 pb-24">
    <div class="mx-auto max-w-3xl">
      <p class="text-sm text-muted">{{ view.organization.name }}</p>
      <h1 class="mt-1 font-heading text-2xl font-bold lg:text-3xl">{{ t('travel.respond_heading') }}</h1>

      <!-- The trip, and nothing identifying the traveller. -->
      <AppCard class="mt-6">
        <h2 class="text-base font-semibold">{{ t('travel.summary_heading') }}</h2>
        <dl class="mt-3 grid gap-3 sm:grid-cols-2">
          <div>
            <dt class="text-xs text-muted">{{ t('travel.destinations') }}</dt>
            <dd class="text-ink">
              {{ trip.destinations.length > 0 ? trip.destinations.join(', ') : t('travel.open_to_suggestions') }}
            </dd>
          </div>
          <div>
            <dt class="text-xs text-muted">{{ t('travel.dates') }}</dt>
            <dd class="text-ink">
              {{ dateOf(trip.check_in) }} – {{ dateOf(trip.check_out) }}
              <span class="text-subtle">({{ t('travel.nights_n', { count: trip.nights }) }})</span>
            </dd>
          </div>
          <div>
            <dt class="text-xs text-muted">{{ t('travel.travellers') }}</dt>
            <dd class="text-ink">
              {{ t('travel.adults_n', { count: trip.adults }) }}
              <template v-if="trip.children > 0">
                , {{ t('travel.children_n', { count: trip.children }) }}
                <span class="text-subtle">({{ trip.child_ages.join(', ') }})</span>
              </template>
            </dd>
          </div>
          <div v-if="trip.departure_location">
            <dt class="text-xs text-muted">{{ t('travel.departure') }}</dt>
            <dd class="text-ink">{{ trip.departure_location }}</dd>
          </div>
        </dl>

        <p v-if="trip.notes" class="mt-4 border-t border-border-subtle pt-3 text-sm text-body-text">
          {{ trip.notes }}
        </p>
      </AppCard>

      <div
        v-if="!meta.is_open"
        class="mt-6 rounded-card bg-surface-container px-4 py-3 text-sm text-muted"
      >{{ t('travel.respond_closed') }}</div>

      <div
        v-else-if="view.status === 'declined'"
        class="mt-6 rounded-card bg-surface-container px-4 py-3 text-sm text-muted"
      >{{ t('travel.respond_declined') }}</div>

      <form v-else class="mt-8" novalidate @submit.prevent="submit">
        <p v-if="sent" class="mb-4 rounded-card bg-primary/10 px-4 py-3 text-sm text-primary-dark">
          {{ t('travel.respond_sent') }}
        </p>
        <p v-if="failure" class="mb-4 rounded-card bg-accent-red/10 px-4 py-3 text-sm text-accent-red">
          {{ failure }}
        </p>

        <h2 class="font-heading text-lg font-semibold">{{ t('travel.respond_options') }}</h2>

        <ol class="mt-4 flex flex-col gap-5">
          <li v-for="(option, index) in options" :key="index">
            <AppCard>
              <div class="flex items-center justify-between">
                <h3 class="text-sm font-medium text-muted">{{ t('travel.respond_option_n', { n: index + 1 }) }}</h3>
                <button
                  v-if="options.length > 1"
                  type="button"
                  class="text-xs text-subtle hover:text-accent-red"
                  @click="removeOption(index)"
                >{{ t('travel.respond_remove') }}</button>
              </div>

              <div class="mt-3 grid gap-3 sm:grid-cols-2">
                <label class="flex flex-col gap-1">
                  <span class="text-sm text-muted">{{ t('travel.respond_price') }}</span>
                  <input
                    v-model="option.price_amount" type="number" min="1" inputmode="numeric"
                    class="rounded-card border border-border-subtle bg-surface px-3 py-2 text-sm"
                  >
                  <span v-if="errors[`suggestions.${index}.price_amount`]" class="text-sm text-accent-red">
                    {{ errors[`suggestions.${index}.price_amount`] }}
                  </span>
                </label>

                <label class="flex flex-col gap-1">
                  <span class="text-sm text-muted">{{ t('rates.currency_label') }}</span>
                  <select
                    v-model="option.price_currency"
                    class="rounded-card border border-border-subtle bg-surface px-3 py-2 text-sm"
                  >
                    <option v-for="currency in meta.currencies" :key="currency" :value="currency">{{ currency }}</option>
                  </select>
                </label>

                <label class="flex flex-col gap-1">
                  <span class="text-sm text-muted">{{ t('travel.respond_hotel') }}</span>
                  <input
                    v-model="option.offered_hotel_name" type="text"
                    class="rounded-card border border-border-subtle bg-surface px-3 py-2 text-sm"
                  >
                </label>

                <label class="flex flex-col gap-1">
                  <span class="text-sm text-muted">{{ t('travel.respond_stars') }}</span>
                  <select
                    v-model="option.hotel_stars"
                    class="rounded-card border border-border-subtle bg-surface px-3 py-2 text-sm"
                  >
                    <option value="">—</option>
                    <option v-for="star in [1, 2, 3, 4, 5]" :key="star" :value="String(star)">{{ star }}</option>
                  </select>
                </label>

                <label class="flex flex-col gap-1">
                  <span class="text-sm text-muted">{{ t('travel.meals') }}</span>
                  <select
                    v-model="option.meal_plan"
                    class="rounded-card border border-border-subtle bg-surface px-3 py-2 text-sm"
                  >
                    <option v-for="plan in ['room_only', 'breakfast', 'half_board', 'full_board', 'all_inclusive']" :key="plan" :value="plan">
                      {{ t(`travel.meal.${plan === 'room_only' ? 'any' : plan}`) }}
                    </option>
                  </select>
                </label>

                <div class="flex flex-col gap-2 pt-6">
                  <label class="flex items-center gap-2 text-sm">
                    <input v-model="option.flight_included" type="checkbox" class="size-4 rounded border-border-subtle text-primary">
                    {{ t('travel.offer_flights_in') }}
                  </label>
                  <label class="flex items-center gap-2 text-sm">
                    <input v-model="option.transfer_included" type="checkbox" class="size-4 rounded border-border-subtle text-primary">
                    {{ t('travel.offer_transfer') }}
                  </label>
                  <label class="flex items-center gap-2 text-sm">
                    <input v-model="option.insurance_included" type="checkbox" class="size-4 rounded border-border-subtle text-primary">
                    {{ t('travel.offer_insurance') }}
                  </label>
                </div>
              </div>

              <label class="mt-3 flex flex-col gap-1">
                <span class="text-sm text-muted">{{ t('travel.respond_inclusions') }}</span>
                <textarea
                  v-model="option.inclusions" rows="2"
                  class="rounded-card border border-border-subtle bg-surface px-3 py-2 text-sm"
                />
              </label>
            </AppCard>
          </li>
        </ol>

        <AppButton
          v-if="options.length < meta.max_suggestions"
          class="mt-4" type="button" variant="secondary" size="sm"
          @click="addOption"
        >{{ t('travel.respond_add_option') }}</AppButton>

        <p v-if="errors.suggestions" class="mt-2 text-sm text-accent-red">{{ errors.suggestions }}</p>

        <div class="mt-8 grid gap-4 sm:grid-cols-2">
          <label class="flex flex-col gap-1 sm:col-span-2">
            <span class="text-sm text-muted">{{ t('travel.respond_note') }}</span>
            <textarea
              v-model="form.reply_text" rows="3"
              class="rounded-card border border-border-subtle bg-surface px-3 py-2 text-sm"
            />
          </label>

          <label class="flex flex-col gap-1">
            <span class="text-sm text-muted">{{ t('travel.respond_phone') }}</span>
            <input
              v-model="form.contact_phone" type="tel"
              class="rounded-card border border-border-subtle bg-surface px-3 py-2 text-sm"
            >
          </label>

          <label class="flex flex-col gap-1">
            <span class="text-sm text-muted">{{ t('travel.respond_valid_until') }}</span>
            <input
              v-model="form.valid_until" type="date"
              class="rounded-card border border-border-subtle bg-surface px-3 py-2 text-sm"
            >
            <span v-if="errors.valid_until" class="text-sm text-accent-red">{{ errors.valid_until }}</span>
          </label>
        </div>

        <div class="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-border-subtle pt-5">
          <button
            type="button"
            class="text-sm text-muted hover:text-accent-red"
            :disabled="submitting"
            @click="decline"
          >{{ t('travel.respond_decline') }}</button>

          <AppButton type="submit" :disabled="submitting">
            {{ submitting ? t('travel.sending') : t('travel.respond_submit') }}
          </AppButton>
        </div>
      </form>
    </div>
  </AppContainer>
</template>
