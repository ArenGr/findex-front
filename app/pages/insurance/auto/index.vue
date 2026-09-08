<script setup lang="ts">
import type { AutoInsuranceOptions, AutoInsuranceResult } from '~/types/api'
import { FindexApiError } from '~/composables/useApi'

/**
 * Compare compulsory motor insurance.
 *
 * The form asks for more than a comparison usually should - an ID number and a
 * bank account - so it says why, next to the fields, rather than burying it in
 * a policy nobody opens. None of it is stored: both are inputs to the
 * insurers' own lookup and nothing reads them back.
 */
const { t, locale } = useI18n()
const localePath = useLocalePath()
const api = useApi()

const { data: options } = await useApiData<AutoInsuranceOptions>(
  'insurance-options',
  '/insurance/auto/options',
)

const form = reactive({
  vehicle_plate: '',
  owner_id_number: '',
  contract_term_months: 12,
  guest_name: '',
  guest_email: '',
  market_phone: '',
  market_email: '',
  market_bank_account: '',
  consent: false,
  company: '',
})

const submitting = ref(false)
const errors = ref<Record<string, string>>({})
const failure = ref('')

const available = computed(() => options.value?.meta.pricing_available ?? false)

async function submit() {
  submitting.value = true
  errors.value = {}
  failure.value = ''

  try {
    const response = await api.post<{
      data: AutoInsuranceResult
      meta: { access_token: string | null }
    }>('/insurance/auto', { ...form, locale: locale.value })

    const token = response.meta.access_token
    await navigateTo(localePath(
      `/insurance/auto/${response.data.id}${token ? `?token=${token}` : ''}`,
    ))
  }
  catch (caught) {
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

useFindexSeo({
  title: t('insurance.meta_title'),
  description: t('insurance.meta_description'),
  path: '/insurance/auto',
})
</script>

<template>
  <AppContainer class="py-12 pb-24">
    <div class="mx-auto max-w-2xl">
      <h1 class="font-heading text-3xl font-bold">{{ t('insurance.heading') }}</h1>
      <p class="mt-3 text-lg text-muted">
        {{ t('insurance.subheading', { count: options?.data.insurers.length ?? 0 }) }}
      </p>

      <!-- Said before somebody types a plate, an ID and a bank account. -->
      <AppCard v-if="options && !available" class="mt-8 text-center">
        <p class="text-base text-muted">{{ t('insurance.unavailable') }}</p>
      </AppCard>

      <AppCard v-else-if="options" class="mt-8">
        <form class="flex flex-col gap-5" novalidate @submit.prevent="submit">
          <p v-if="failure" class="rounded-card bg-accent-red/10 px-4 py-3 text-sm text-accent-red">
            {{ failure }}
          </p>

          <div class="grid gap-4 sm:grid-cols-2">
            <label class="flex flex-col gap-1">
              <span class="text-sm font-medium text-muted">{{ t('insurance.plate') }}</span>
              <input
                v-model="form.vehicle_plate" type="text" autocapitalize="characters"
                class="rounded-card border border-border-subtle bg-surface px-3 py-2 text-sm uppercase"
              >
              <span v-if="errors.vehicle_plate" class="text-sm text-accent-red">{{ errors.vehicle_plate }}</span>
            </label>

            <label class="flex flex-col gap-1">
              <span class="text-sm font-medium text-muted">{{ t('insurance.term') }}</span>
              <select
                v-model.number="form.contract_term_months"
                class="rounded-card border border-border-subtle bg-surface px-3 py-2 text-sm"
              >
                <option v-for="term in options.data.contract_terms" :key="term" :value="term">
                  {{ t('insurance.months', { count: term }) }}
                </option>
              </select>
            </label>
          </div>

          <label class="flex flex-col gap-1">
            <span class="text-sm font-medium text-muted">{{ t('insurance.owner_id') }}</span>
            <input
              v-model="form.owner_id_number" type="text" autocapitalize="characters"
              class="rounded-card border border-border-subtle bg-surface px-3 py-2 text-sm uppercase"
            >
            <span v-if="errors.owner_id_number" class="text-sm text-accent-red">{{ errors.owner_id_number }}</span>
            <span v-else class="text-xs text-subtle">{{ t('insurance.owner_id_note') }}</span>
          </label>

          <fieldset class="rounded-card border border-border-subtle p-4">
            <legend class="px-1 text-sm font-medium text-muted">{{ t('insurance.insurer_needs') }}</legend>
            <p class="text-xs text-subtle">{{ t('insurance.insurer_needs_note') }}</p>

            <div class="mt-3 grid gap-4 sm:grid-cols-2">
              <label class="flex flex-col gap-1">
                <span class="text-sm text-muted">{{ t('insurance.phone') }}</span>
                <input
                  v-model="form.market_phone" type="tel"
                  class="rounded-card border border-border-subtle bg-surface px-3 py-2 text-sm"
                >
                <span v-if="errors.market_phone" class="text-sm text-accent-red">{{ errors.market_phone }}</span>
              </label>

              <label class="flex flex-col gap-1">
                <span class="text-sm text-muted">{{ t('insurance.contact_email') }}</span>
                <input
                  v-model="form.market_email" type="email"
                  class="rounded-card border border-border-subtle bg-surface px-3 py-2 text-sm"
                >
                <span v-if="errors.market_email" class="text-sm text-accent-red">{{ errors.market_email }}</span>
              </label>

              <label class="flex flex-col gap-1 sm:col-span-2">
                <span class="text-sm text-muted">{{ t('insurance.bank_account') }}</span>
                <input
                  v-model="form.market_bank_account" type="text" inputmode="numeric"
                  class="rounded-card border border-border-subtle bg-surface px-3 py-2 text-sm"
                >
                <span v-if="errors.market_bank_account" class="text-sm text-accent-red">
                  {{ errors.market_bank_account }}
                </span>
                <span v-else class="text-xs text-subtle">{{ t('insurance.bank_account_note') }}</span>
              </label>
            </div>
          </fieldset>

          <div class="grid gap-4 sm:grid-cols-2">
            <label class="flex flex-col gap-1">
              <span class="text-sm font-medium text-muted">{{ t('travel.your_name') }}</span>
              <input
                v-model="form.guest_name" type="text" autocomplete="name"
                class="rounded-card border border-border-subtle bg-surface px-3 py-2 text-sm"
              >
              <span v-if="errors.guest_name" class="text-sm text-accent-red">{{ errors.guest_name }}</span>
            </label>

            <label class="flex flex-col gap-1">
              <span class="text-sm font-medium text-muted">{{ t('travel.your_email') }}</span>
              <input
                v-model="form.guest_email" type="email" autocomplete="email"
                class="rounded-card border border-border-subtle bg-surface px-3 py-2 text-sm"
              >
              <span v-if="errors.guest_email" class="text-sm text-accent-red">{{ errors.guest_email }}</span>
            </label>
          </div>

          <label class="flex items-start gap-2">
            <input v-model="form.consent" type="checkbox" class="mt-1 size-4 rounded border-border-subtle text-primary">
            <span class="text-sm text-body-text">{{ t('insurance.consent') }}</span>
          </label>
          <p v-if="errors.consent" class="-mt-3 text-sm text-accent-red">{{ errors.consent }}</p>

          <div class="hidden" aria-hidden="true">
            <label>Company<input v-model="form.company" type="text" tabindex="-1" autocomplete="off"></label>
          </div>

          <div>
            <AppButton type="submit" :disabled="submitting">
              {{ submitting ? t('insurance.pricing') : t('insurance.submit') }}
            </AppButton>
          </div>
        </form>
      </AppCard>

      <p class="mt-6 text-sm text-subtle">{{ t('insurance.privacy_note') }}</p>
    </div>
  </AppContainer>
</template>
