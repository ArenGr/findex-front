<script setup lang="ts">
import type { TravelCountry } from '~/types/api'
import type { TripDraft } from '~/composables/useTravelWizard'

/**
 * What is about to be sent, before it is sent.
 *
 * Each line links back to the step it came from, because the last thing
 * somebody should have to do to fix a date is guess which step it was on.
 */
const props = defineProps<{ draft: TripDraft, countries: TravelCountry[] }>()
defineEmits<{ edit: [number] }>()

const { t, locale } = useI18n()

const named = (code: string) => props.countries.find(c => c.code === code)?.name ?? code

const destinations = computed(() =>
  props.draft.open_to_suggestions && props.draft.destination_countries.length === 0
    ? t('travel.open_to_suggestions')
    : props.draft.destination_countries.map(named).join(', '),
)

const dates = computed(() => {
  if (!props.draft.check_in || !props.draft.check_out) return '—'

  const format = (iso: string) =>
    new Date(iso).toLocaleDateString(locale.value, { day: 'numeric', month: 'short', year: 'numeric' })

  return `${format(props.draft.check_in)} – ${format(props.draft.check_out)}`
})

const party = computed(() => {
  const parts = [t('travel.adults_n', { count: props.draft.adults })]
  if (props.draft.children > 0) parts.push(t('travel.children_n', { count: props.draft.children }))
  return parts.join(', ')
})
</script>

<template>
  <div class="rounded-card bg-surface-container-low p-4">
    <h3 class="text-sm font-semibold text-ink">{{ t('travel.summary_heading') }}</h3>

    <dl class="mt-3 flex flex-col gap-2 text-sm">
      <div v-for="row in [
        { label: t('travel.destinations'), value: destinations, step: 1 },
        { label: t('travel.dates'), value: dates, step: 1 },
        { label: t('travel.travellers'), value: party, step: 1 },
        { label: t('travel.budget'), value: draft.budget_band ? t(`travel.budget_band.${draft.budget_band}`) : t('travel.budget_unsure'), step: 2 },
      ]" :key="row.label" class="flex items-baseline justify-between gap-3">
        <dt class="text-muted">{{ row.label }}</dt>
        <dd class="flex items-baseline gap-2 text-right">
          <span class="text-ink">{{ row.value || '—' }}</span>
          <button
            type="button"
            class="text-xs text-accent-blue hover:underline"
            @click="$emit('edit', row.step)"
          >{{ t('travel.edit') }}</button>
        </dd>
      </div>
    </dl>
  </div>
</template>
