<script setup lang="ts">
import type { TravelOptions, TravelRequest } from '~/types/api'
import { FindexApiError } from '~/composables/useApi'

/**
 * The request wizard.
 *
 * Three steps, one at a time, in the same place. Only the active step is in
 * the DOM - a step that is merely hidden is still tabbable and still read
 * aloud, and the old page stacked all three into one tall column, which is
 * what made it a form pretending to be a wizard.
 *
 * The draft survives moving between steps; going back to change a date and
 * forward again loses nothing.
 */
const props = defineProps<{ options: TravelOptions }>()

const { t, locale } = useI18n()
const localePath = useLocalePath()
const api = useApi()

const optionsRef = computed(() => props.options)
const wizard = useTravelWizard(optionsRef as Ref<TravelOptions | null>)
const { step, furthest, draft, stepErrors, canLeaveStep } = wizard

const submitting = ref(false)
const errors = ref<Record<string, string>>({})
const failure = ref('')

const countries = computed(() => props.options.data.countries)
const featured = computed(() =>
  props.options.data.featured_destinations
    .map(code => countries.value.find(c => c.code === code))
    .filter((c): c is NonNullable<typeof c> => Boolean(c)),
)

const chosen = computed(() =>
  draft.destination_countries
    .map(code => countries.value.find(c => c.code === code))
    .filter((c): c is NonNullable<typeof c> => Boolean(c)),
)

/** Somewhere they picked that nobody is currently taking requests for. */
const unservedChoices = computed(() => chosen.value.filter(c => !c.is_served))

const search = ref('')
const searchResults = computed(() => {
  const needle = search.value.trim().toLowerCase()
  if (needle.length < 2) return []

  return countries.value
    .filter(c => c.name.toLowerCase().includes(needle))
    .slice(0, 8)
})

const today = new Date().toISOString().slice(0, 10)

async function submit() {
  if (!canLeaveStep(3)) return

  submitting.value = true
  errors.value = {}
  failure.value = ''

  try {
    const response = await api.post<{
      data: TravelRequest
      meta: { access_token: string | null, duplicate: boolean, partners_contacted: number }
    }>('/travel/requests', wizard.payload(locale.value))

    const token = response.meta.access_token
    await navigateTo(localePath(
      `/tourism/${response.data.id}${token ? `?token=${token}` : ''}`,
    ))
  }
  catch (error) {
    /*
     * A 422 comes back in two shapes. Usually it carries per-field errors and
     * belongs next to the fields. But a domain refusal - nobody serves this
     * destination - is also a 422, with a code and a message and no `errors`
     * at all. Treating every 422 as field errors set an empty map and showed
     * nothing, so pressing submit appeared to do nothing whatsoever.
     */
    const fieldErrors = error instanceof FindexApiError ? (error.errors ?? {}) : {}

    if (error instanceof FindexApiError && error.isValidation && Object.keys(fieldErrors).length > 0) {
      errors.value = Object.fromEntries(
        Object.entries(fieldErrors).map(([field, messages]) => [field, messages[0]!]),
      )

      // Send them back to the step the rejected field lives on, rather than
      // showing an error against something they cannot see.
      const first = Object.keys(errors.value)[0] ?? ''
      if (['departure_location', 'destination_countries', 'check_in', 'check_out', 'adults', 'child_ages'].includes(first)) {
        wizard.goTo(1)
      }
      else if (['guest_name', 'guest_email', 'consent', 'company'].includes(first)) {
        wizard.goTo(3)
      }
    }
    else if (error instanceof FindexApiError) {
      failure.value = error.message
    }
    else {
      failure.value = t('errors.network')
    }
  }
  finally {
    submitting.value = false
  }
}
</script>

<template>
  <AppCard id="request" class="scroll-mt-24">
    <WizardStepper :step="step" :furthest="furthest" :total="wizard.TOTAL_STEPS" @go="wizard.goTo" />

    <form class="mt-6" novalidate @submit.prevent="submit">
      <p v-if="failure" class="mb-4 rounded-card bg-accent-red/10 px-4 py-3 text-sm text-accent-red">
        {{ failure }}
      </p>

      <!-- Step 1 — where and when -->
      <fieldset v-if="step === 1" class="flex flex-col gap-5">
        <legend class="sr-only">{{ t('travel.step_title_1') }}</legend>

        <div>
          <span class="text-sm font-medium text-muted">{{ t('travel.destinations') }}</span>

          <div class="mt-2 flex flex-wrap gap-2">
            <button
              v-for="country in featured"
              :key="country.code"
              type="button"
              class="rounded-full border px-3 py-1.5 text-sm transition-colors"
              :class="draft.destination_countries.includes(country.code)
                ? 'border-primary bg-primary/10 text-primary-dark'
                : 'border-border-subtle text-body-text hover:border-primary'"
              :aria-pressed="draft.destination_countries.includes(country.code)"
              @click="wizard.toggleDestination(country.code)"
            >{{ country.flag }} {{ country.name }}</button>
          </div>

          <label class="mt-3 block">
            <span class="sr-only">{{ t('travel.search_country') }}</span>
            <input
              v-model="search"
              type="search"
              class="w-full rounded-card border border-border-subtle bg-surface px-3 py-2 text-sm"
              :placeholder="t('travel.search_country')"
            >
          </label>

          <ul v-if="searchResults.length > 0" class="mt-2 flex flex-wrap gap-2">
            <li v-for="country in searchResults" :key="country.code">
              <button
                type="button"
                class="rounded-full border border-border-subtle px-3 py-1.5 text-sm hover:border-primary"
                @click="wizard.toggleDestination(country.code); search = ''"
              >{{ country.flag }} {{ country.name }}</button>
            </li>
          </ul>

          <ul v-if="chosen.length > 0" class="mt-3 flex flex-wrap gap-2">
            <li
              v-for="country in chosen"
              :key="country.code"
              class="flex items-center gap-2 rounded-full bg-surface-container py-1 pl-3 pr-1 text-sm"
            >
              <span>{{ country.flag }} {{ country.name }}</span>
              <button
                type="button"
                class="px-1.5 text-subtle hover:text-ink"
                :aria-label="t('travel.remove_destination', { name: country.name })"
                @click="wizard.toggleDestination(country.code)"
              >×</button>
            </li>
          </ul>

          <label class="mt-3 flex items-center gap-2">
            <input v-model="draft.open_to_suggestions" type="checkbox" class="size-4 rounded border-border-subtle text-primary">
            <span class="text-sm text-body-text">{{ t('travel.open_to_suggestions') }}</span>
          </label>

          <!-- Said before they fill in two more steps, not after. -->
          <p v-if="unservedChoices.length > 0" class="mt-2 rounded-card bg-accent-yellow/10 px-3 py-2 text-sm text-ink">
            {{ t('travel.destination_unserved', { names: unservedChoices.map(c => c.name).join(', ') }) }}
          </p>

          <p v-if="errors.destination_countries" class="mt-1 text-sm text-accent-red">
            {{ errors.destination_countries }}
          </p>
        </div>

        <div class="grid gap-4 sm:grid-cols-2">
          <label class="flex flex-col gap-1">
            <span class="text-sm font-medium text-muted">{{ t('travel.check_in') }}</span>
            <input
              v-model="draft.check_in" type="date" :min="today"
              class="rounded-card border border-border-subtle bg-surface px-3 py-2 text-sm"
            >
            <span v-if="errors.check_in" class="text-sm text-accent-red">{{ errors.check_in }}</span>
          </label>

          <label class="flex flex-col gap-1">
            <span class="text-sm font-medium text-muted">{{ t('travel.check_out') }}</span>
            <input
              v-model="draft.check_out" type="date" :min="draft.check_in || today"
              class="rounded-card border border-border-subtle bg-surface px-3 py-2 text-sm"
            >
            <span v-if="errors.check_out" class="text-sm text-accent-red">{{ errors.check_out }}</span>
          </label>
        </div>

        <label class="flex flex-col gap-1">
          <span class="text-sm font-medium text-muted">{{ t('travel.date_flexibility') }}</span>
          <select v-model="draft.date_flexibility" class="rounded-card border border-border-subtle bg-surface px-3 py-2 text-sm">
            <option value="">{{ t('travel.dates_exact') }}</option>
            <option v-for="option in options.data.date_flexibility" :key="option" :value="option">
              {{ t(`travel.flexibility.${option}`) }}
            </option>
          </select>
        </label>

        <div class="grid gap-4 sm:grid-cols-2">
          <label class="flex flex-col gap-1">
            <span class="text-sm font-medium text-muted">{{ t('travel.adults') }}</span>
            <input
              v-model.number="draft.adults" type="number" min="1" :max="options.meta.max_adults"
              class="rounded-card border border-border-subtle bg-surface px-3 py-2 text-sm"
            >
          </label>

          <label class="flex flex-col gap-1">
            <span class="text-sm font-medium text-muted">{{ t('travel.children') }}</span>
            <input
              v-model.number="draft.children" type="number" min="0" :max="options.meta.max_children"
              class="rounded-card border border-border-subtle bg-surface px-3 py-2 text-sm"
            >
          </label>
        </div>

        <!-- An age per child: a partner quoting for a family needs to know
             whether they are two or fifteen. -->
        <div v-if="draft.children > 0">
          <span class="text-sm font-medium text-muted">{{ t('travel.child_ages') }}</span>
          <div class="mt-2 flex flex-wrap gap-2">
            <label v-for="(_, index) in draft.child_ages" :key="index" class="flex items-center gap-1">
              <span class="sr-only">{{ t('travel.child_age_n', { n: index + 1 }) }}</span>
              <input
                v-model.number="draft.child_ages[index]"
                type="number" min="0" :max="options.meta.max_child_age"
                class="w-16 rounded-card border border-border-subtle bg-surface px-2 py-1.5 text-sm"
              >
            </label>
          </div>
          <p v-if="errors.child_ages" class="mt-1 text-sm text-accent-red">{{ errors.child_ages }}</p>
        </div>

        <label class="flex flex-col gap-1">
          <span class="text-sm font-medium text-muted">{{ t('travel.departure') }}</span>
          <input
            v-model="draft.departure_location" type="text"
            class="rounded-card border border-border-subtle bg-surface px-3 py-2 text-sm"
          >
          <span v-if="errors.departure_location" class="text-sm text-accent-red">{{ errors.departure_location }}</span>
        </label>
      </fieldset>

      <!-- Step 2 — how they want to travel -->
      <fieldset v-else-if="step === 2" class="flex flex-col gap-5">
        <legend class="sr-only">{{ t('travel.step_title_2') }}</legend>

        <div class="grid gap-4 sm:grid-cols-2">
          <label class="flex flex-col gap-1">
            <span class="text-sm font-medium text-muted">{{ t('travel.flights') }}</span>
            <select v-model="draft.flight_preference" class="rounded-card border border-border-subtle bg-surface px-3 py-2 text-sm">
              <option v-for="option in options.data.flight_preferences" :key="option" :value="option">
                {{ t(`travel.flight.${option}`) }}
              </option>
            </select>
          </label>

          <label class="flex flex-col gap-1">
            <span class="text-sm font-medium text-muted">{{ t('travel.hotel_class') }}</span>
            <select v-model="draft.hotel_preference" class="rounded-card border border-border-subtle bg-surface px-3 py-2 text-sm">
              <option v-for="option in options.data.hotel_preferences" :key="option" :value="option">
                {{ option === 'any' ? t('travel.hotel.any') : t('travel.hotel.stars', { count: Number(option) }) }}
              </option>
            </select>
          </label>

          <label class="flex flex-col gap-1">
            <span class="text-sm font-medium text-muted">{{ t('travel.meals') }}</span>
            <select v-model="draft.meal_preference" class="rounded-card border border-border-subtle bg-surface px-3 py-2 text-sm">
              <option v-for="option in options.data.meal_preferences" :key="option" :value="option">
                {{ t(`travel.meal.${option}`) }}
              </option>
            </select>
          </label>

          <label class="flex flex-col gap-1">
            <span class="text-sm font-medium text-muted">{{ t('travel.budget') }}</span>
            <select v-model="draft.budget_band" class="rounded-card border border-border-subtle bg-surface px-3 py-2 text-sm">
              <option value="">{{ t('travel.budget_unsure') }}</option>
              <option v-for="band in options.data.budget_bands" :key="band.key" :value="band.key">
                {{ t(`travel.budget_band.${band.key}`) }}
              </option>
            </select>
          </label>
        </div>

        <div>
          <span class="text-sm font-medium text-muted">
            {{ t('travel.priorities', { max: options.meta.max_priorities }) }}
          </span>
          <div class="mt-2 flex flex-wrap gap-2">
            <button
              v-for="key in options.data.priorities"
              :key="key"
              type="button"
              class="rounded-full border px-3 py-1.5 text-sm transition-colors disabled:opacity-40"
              :class="draft.priorities.includes(key)
                ? 'border-primary bg-primary/10 text-primary-dark'
                : 'border-border-subtle text-body-text hover:border-primary'"
              :disabled="!draft.priorities.includes(key) && draft.priorities.length >= options.meta.max_priorities"
              :aria-pressed="draft.priorities.includes(key)"
              @click="wizard.togglePriority(key)"
            >{{ t(`travel.priority.${key}`) }}</button>
          </div>
        </div>

        <label class="flex items-center gap-2">
          <input v-model="draft.insurance" type="checkbox" class="size-4 rounded border-border-subtle text-primary">
          <span class="text-sm text-body-text">{{ t('travel.insurance') }}</span>
        </label>

        <label class="flex flex-col gap-1">
          <span class="text-sm font-medium text-muted">{{ t('travel.hotel_name') }}</span>
          <input
            v-model="draft.hotel_name" type="text"
            class="rounded-card border border-border-subtle bg-surface px-3 py-2 text-sm"
            :placeholder="t('travel.hotel_name_placeholder')"
          >
        </label>

        <label class="flex flex-col gap-1">
          <span class="text-sm font-medium text-muted">{{ t('travel.notes') }}</span>
          <textarea
            v-model="draft.notes" rows="3"
            class="rounded-card border border-border-subtle bg-surface px-3 py-2 text-sm"
            :placeholder="t('travel.notes_placeholder')"
          />
        </label>
      </fieldset>

      <!-- Step 3 — who to reply to -->
      <fieldset v-else class="flex flex-col gap-5">
        <legend class="sr-only">{{ t('travel.step_title_3') }}</legend>

        <TravelSummary :draft="draft" :countries="countries" @edit="wizard.goTo" />

        <div class="grid gap-4 sm:grid-cols-2">
          <label class="flex flex-col gap-1">
            <span class="text-sm font-medium text-muted">{{ t('travel.your_name') }}</span>
            <input
              v-model="draft.guest_name" type="text" autocomplete="name"
              class="rounded-card border border-border-subtle bg-surface px-3 py-2 text-sm"
            >
            <span v-if="errors.guest_name" class="text-sm text-accent-red">{{ errors.guest_name }}</span>
          </label>

          <label class="flex flex-col gap-1">
            <span class="text-sm font-medium text-muted">{{ t('travel.your_email') }}</span>
            <input
              v-model="draft.guest_email" type="email" autocomplete="email"
              class="rounded-card border border-border-subtle bg-surface px-3 py-2 text-sm"
            >
            <span v-if="errors.guest_email" class="text-sm text-accent-red">{{ errors.guest_email }}</span>
          </label>
        </div>

        <label class="flex items-start gap-2">
          <input v-model="draft.consent" type="checkbox" class="mt-1 size-4 rounded border-border-subtle text-primary">
          <span class="text-sm text-body-text">{{ t('travel.consent') }}</span>
        </label>
        <p v-if="errors.consent" class="-mt-3 text-sm text-accent-red">{{ errors.consent }}</p>

        <div class="hidden" aria-hidden="true">
          <label>Company<input v-model="draft.company" type="text" tabindex="-1" autocomplete="off"></label>
        </div>
      </fieldset>

      <div class="mt-8 flex items-center justify-between gap-3 border-t border-border-subtle pt-5">
        <AppButton v-if="step > 1" type="button" variant="secondary" @click="wizard.back()">
          {{ t('travel.back') }}
        </AppButton>
        <span v-else />

        <AppButton
          v-if="step < wizard.TOTAL_STEPS"
          type="button"
          :disabled="!canLeaveStep(step)"
          @click="wizard.next()"
        >{{ t('travel.continue') }}</AppButton>

        <AppButton v-else type="submit" :disabled="submitting || !canLeaveStep(3)">
          {{ submitting ? t('travel.sending') : t('travel.submit') }}
        </AppButton>
      </div>

      <p v-if="step < wizard.TOTAL_STEPS && !canLeaveStep(step)" class="mt-3 text-right text-sm text-subtle">
        {{ t('travel.complete_step') }}
      </p>
    </form>
  </AppCard>
</template>
