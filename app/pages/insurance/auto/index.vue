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
const insurers = computed(() => options.value?.data.insurers ?? [])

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
  <div>
    <InsuranceHero :insurers="insurers" :available="available" />

    <AppContainer class="py-14 lg:py-16">
      <div class="grid gap-10 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] lg:gap-14">
        <div id="request" class="min-w-0 scroll-mt-24">
          <!-- Said before somebody types a plate, an ID and a bank account. -->
          <div v-if="options && !available" class="card-surface p-8 text-center sm:p-10">
            <span class="mx-auto flex size-14 items-center justify-center rounded-2xl border border-insurance-line bg-insurance-tint">
              <ShieldMark class="size-7" />
            </span>

            <h2 class="mt-5 font-heading text-xl font-bold text-ink">{{ t('insurance.unavailable_heading') }}</h2>
            <p class="mx-auto mt-3 max-w-[46ch] text-base leading-relaxed text-muted">{{ t('insurance.unavailable') }}</p>

            <p class="mt-7">
              <NuxtLink :to="localePath('/insurance/companies')" class="btn btn-secondary">
                {{ t('insurance.unavailable_cta') }}
              </NuxtLink>
            </p>
          </div>

          <div v-else-if="options" class="card-surface p-6 sm:p-8">
            <form class="flex flex-col gap-8" novalidate @submit.prevent="submit">
              <p v-if="failure" class="rounded-card bg-accent-red/10 px-4 py-3 text-sm text-accent-red">
                {{ failure }}
              </p>

              <section>
                <h2 class="font-heading text-lg font-semibold text-ink">{{ t('insurance.section_vehicle') }}</h2>

                <div class="mt-4 grid gap-4 sm:grid-cols-[minmax(0,1fr)_11rem]">
                  <label class="flex flex-col gap-1.5">
                    <span class="text-sm font-medium text-muted">{{ t('insurance.plate') }}</span>
                    <PlateInput v-model="form.vehicle_plate" :invalid="Boolean(errors.vehicle_plate)" />
                    <span v-if="errors.vehicle_plate" class="text-sm text-accent-red">{{ errors.vehicle_plate }}</span>
                  </label>

                  <label class="flex flex-col gap-1.5">
                    <span class="text-sm font-medium text-muted">{{ t('insurance.term') }}</span>
                    <select v-model.number="form.contract_term_months" class="field py-4">
                      <option v-for="term in options.data.contract_terms" :key="term" :value="term">
                        {{ t('insurance.months', { count: term }) }}
                      </option>
                    </select>
                  </label>
                </div>
              </section>

              <section class="border-t border-border-subtle pt-7">
                <h2 class="font-heading text-lg font-semibold text-ink">{{ t('insurance.section_owner') }}</h2>

                <label class="mt-4 flex flex-col gap-1.5">
                  <span class="text-sm font-medium text-muted">{{ t('insurance.owner_id') }}</span>
                  <input
                    v-model="form.owner_id_number" type="text" autocapitalize="characters"
                    class="field uppercase"
                  >
                  <span v-if="errors.owner_id_number" class="text-sm text-accent-red">{{ errors.owner_id_number }}</span>
                  <span v-else class="text-xs text-subtle">{{ t('insurance.owner_id_note') }}</span>
                </label>
              </section>

              <!-- The insurers' own requirements, in their own panel: these are
                   the fields nobody expects a comparison to ask for. -->
              <fieldset class="min-w-0 rounded-2xl border border-insurance-line bg-insurance-tint px-5 py-5 sm:px-6">
                <!-- float-left keeps a wrapped legend inside the panel instead of
                     straddling its top border. -->
                <legend class="float-left flex w-full items-center gap-2 font-heading text-base font-semibold text-ink">
                  <ShieldMark class="size-5" />
                  {{ t('insurance.insurer_needs') }}
                </legend>
                <p class="clear-both pt-2 text-sm leading-relaxed text-muted">{{ t('insurance.insurer_needs_note') }}</p>

                <div class="mt-4 grid gap-4 sm:grid-cols-2">
                  <label class="flex flex-col gap-1.5">
                    <span class="text-sm font-medium text-muted">{{ t('insurance.phone') }}</span>
                    <input v-model="form.market_phone" type="tel" class="field">
                    <span v-if="errors.market_phone" class="text-sm text-accent-red">{{ errors.market_phone }}</span>
                  </label>

                  <label class="flex flex-col gap-1.5">
                    <span class="text-sm font-medium text-muted">{{ t('insurance.contact_email') }}</span>
                    <input v-model="form.market_email" type="email" class="field">
                    <span v-if="errors.market_email" class="text-sm text-accent-red">{{ errors.market_email }}</span>
                  </label>

                  <label class="flex flex-col gap-1.5 sm:col-span-2">
                    <span class="text-sm font-medium text-muted">{{ t('insurance.bank_account') }}</span>
                    <input v-model="form.market_bank_account" type="text" inputmode="numeric" class="field">
                    <span v-if="errors.market_bank_account" class="text-sm text-accent-red">
                      {{ errors.market_bank_account }}
                    </span>
                    <span v-else class="text-xs text-subtle">{{ t('insurance.bank_account_note') }}</span>
                  </label>
                </div>
              </fieldset>

              <section class="border-t border-border-subtle pt-7">
                <h2 class="font-heading text-lg font-semibold text-ink">{{ t('insurance.section_you') }}</h2>

                <div class="mt-4 grid gap-4 sm:grid-cols-2">
                  <label class="flex flex-col gap-1.5">
                    <span class="text-sm font-medium text-muted">{{ t('travel.your_name') }}</span>
                    <input v-model="form.guest_name" type="text" autocomplete="name" class="field">
                    <span v-if="errors.guest_name" class="text-sm text-accent-red">{{ errors.guest_name }}</span>
                  </label>

                  <label class="flex flex-col gap-1.5">
                    <span class="text-sm font-medium text-muted">{{ t('travel.your_email') }}</span>
                    <input v-model="form.guest_email" type="email" autocomplete="email" class="field">
                    <span v-if="errors.guest_email" class="text-sm text-accent-red">{{ errors.guest_email }}</span>
                  </label>
                </div>
              </section>

              <div class="border-t border-border-subtle pt-7">
                <label class="flex items-start gap-3">
                  <input v-model="form.consent" type="checkbox" class="mt-1 size-4 rounded border-border-subtle text-primary">
                  <span class="text-sm leading-relaxed text-body-text">{{ t('insurance.consent') }}</span>
                </label>
                <p v-if="errors.consent" class="mt-2 text-sm text-accent-red">{{ errors.consent }}</p>

                <div class="hidden" aria-hidden="true">
                  <label>Company<input v-model="form.company" type="text" tabindex="-1" autocomplete="off"></label>
                </div>

                <AppButton type="submit" class="mt-5 w-full px-8 text-base sm:w-auto" :disabled="submitting">
                  {{ submitting ? t('insurance.pricing') : t('insurance.submit') }}
                </AppButton>
              </div>
            </form>
          </div>
        </div>

        <aside class="min-w-0 lg:sticky lg:top-24 lg:self-start">
          <h2 class="font-heading text-lg font-semibold text-ink">{{ t('insurance.how_heading') }}</h2>

          <ol class="mt-5 flex flex-col gap-5">
            <li v-for="n in 3" :key="n" class="flex gap-3">
              <span
                class="flex size-7 shrink-0 items-center justify-center rounded-full bg-primary/10 text-sm font-semibold text-primary-dark"
                aria-hidden="true"
              >{{ n }}</span>
              <div>
                <h3 class="text-base font-medium text-ink">{{ t(`insurance.how_${n}_title`) }}</h3>
                <p class="mt-1 text-sm leading-relaxed text-muted">{{ t(`insurance.how_${n}_body`) }}</p>
              </div>
            </li>
          </ol>

          <div class="mt-8 rounded-2xl border border-insurance-line bg-insurance-tint p-5">
            <h2 class="flex items-center gap-2 font-heading text-base font-semibold text-ink">
              <ShieldMark class="size-5 shrink-0" />
              {{ t('insurance.privacy_heading') }}
            </h2>
            <p class="mt-2 text-sm leading-relaxed text-muted">{{ t('insurance.privacy_note') }}</p>
          </div>
        </aside>
      </div>
    </AppContainer>
  </div>
</template>
