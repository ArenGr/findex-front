<script setup lang="ts">
import type { ExchangeOptions, ExchangeRequest } from '~/types/api'
import { FindexApiError } from '~/composables/useApi'

/**
 * Ask exchange offices to beat their posted rate.
 *
 * A single short form rather than a wizard: this is one number, one currency
 * and one direction, and somebody with a large amount of cash to change wants
 * it asked in ten seconds, not walked through three steps.
 */
const { t, locale } = useI18n()
const localePath = useLocalePath()
const api = useApi()

const { data: options } = await useApiData<ExchangeOptions>('exchange-options', '/exchange/options')

const form = reactive({
  currency_code: '',
  amount: '',
  rate_field: 'buy_rate',
  preferred_city: '',
  valid_for: '',
  notes: '',
  guest_email: '',
  company: '',
})

watchEffect(() => {
  if (form.currency_code === '' && options.value?.data.currencies[0]) {
    form.currency_code = options.value.data.currencies[0].code
  }
  if (form.valid_for === '' && options.value?.meta.default_valid_for) {
    form.valid_for = options.value.meta.default_valid_for
  }
})

const minimum = computed(() =>
  options.value?.data.currencies.find(c => c.code === form.currency_code)?.minimum ?? null,
)

const submitting = ref(false)
const errors = ref<Record<string, string>>({})
const failure = ref('')

async function submit() {
  submitting.value = true
  errors.value = {}
  failure.value = ''

  try {
    const response = await api.post<{
      data: ExchangeRequest
      meta: { access_token: string | null, offices_contacted: number }
    }>('/exchange/requests', {
      currency_code: form.currency_code,
      amount: Number(form.amount),
      rate_field: form.rate_field,
      preferred_city: form.preferred_city || undefined,
      valid_for: form.valid_for || undefined,
      notes: form.notes || undefined,
      guest_email: form.guest_email || undefined,
      company: form.company || undefined,
      locale: locale.value,
    })

    const token = response.meta.access_token
    await navigateTo(localePath(`/exchange/${response.data.id}${token ? `?token=${token}` : ''}`))
  }
  catch (caught) {
    const fields = caught instanceof FindexApiError ? (caught.errors ?? {}) : {}

    if (caught instanceof FindexApiError && Object.keys(fields).length > 0) {
      errors.value = Object.fromEntries(
        Object.entries(fields).map(([field, messages]) => [field, messages[0]!]),
      )
    }
    else if (caught instanceof FindexApiError) {
      // A refusal with a code and no field errors - too small, nobody
      // quoting. It has to reach the person either way.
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
  title: t('exchange.meta_title'),
  description: t('exchange.meta_description'),
  path: '/exchange',
})
</script>

<template>
  <AppContainer class="py-12 pb-24">
    <div class="mx-auto max-w-2xl">
      <h1 class="font-heading text-3xl font-bold">{{ t('exchange.heading') }}</h1>
      <p class="mt-3 text-lg text-muted">{{ t('exchange.subheading') }}</p>

      <AppCard v-if="options && options.data.currencies.length === 0" class="mt-8 text-center">
        <p class="text-base text-muted">{{ t('exchange.none_quoting') }}</p>
      </AppCard>

      <AppCard v-else-if="options" class="mt-8">
        <form class="flex flex-col gap-5" novalidate @submit.prevent="submit">
          <p v-if="failure" class="rounded-card bg-accent-red/10 px-4 py-3 text-sm text-accent-red">
            {{ failure }}
          </p>

          <fieldset>
            <legend class="text-sm font-medium text-muted">{{ t('exchange.direction') }}</legend>
            <div class="mt-2 inline-flex rounded-card border border-border-subtle bg-surface p-1">
              <button
                v-for="option in [
                  { value: 'buy_rate', label: t('exchange.i_am_selling') },
                  { value: 'sell_rate', label: t('exchange.i_am_buying') },
                ]"
                :key="option.value"
                type="button"
                class="rounded-[0.5rem] px-4 py-1.5 text-sm transition-colors"
                :class="form.rate_field === option.value ? 'bg-primary text-white' : 'text-muted hover:text-ink'"
                :aria-pressed="form.rate_field === option.value"
                @click="form.rate_field = option.value"
              >{{ option.label }}</button>
            </div>
          </fieldset>

          <div class="grid gap-4 sm:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
            <label class="flex flex-col gap-1">
              <span class="text-sm font-medium text-muted">{{ t('exchange.amount') }}</span>
              <input
                v-model="form.amount" type="number" inputmode="decimal" min="0"
                class="rounded-card border border-border-subtle bg-surface px-3 py-2 text-sm"
              >
              <span v-if="errors.amount" class="text-sm text-accent-red">{{ errors.amount }}</span>
              <span v-else-if="minimum" class="text-xs text-subtle">
                {{ t('exchange.minimum', { amount: minimum.toLocaleString(locale), currency: form.currency_code }) }}
              </span>
            </label>

            <label class="flex flex-col gap-1">
              <span class="text-sm font-medium text-muted">{{ t('rates.currency_label') }}</span>
              <select
                v-model="form.currency_code"
                class="rounded-card border border-border-subtle bg-surface px-3 py-2 text-sm"
              >
                <option v-for="currency in options.data.currencies" :key="currency.code" :value="currency.code">
                  {{ currency.code }}
                </option>
              </select>
            </label>
          </div>

          <div class="grid gap-4 sm:grid-cols-2">
            <label v-if="options.data.cities.length > 0" class="flex flex-col gap-1">
              <span class="text-sm font-medium text-muted">{{ t('exchange.city') }}</span>
              <select
                v-model="form.preferred_city"
                class="rounded-card border border-border-subtle bg-surface px-3 py-2 text-sm"
              >
                <option value="">{{ t('exchange.city_any') }}</option>
                <option v-for="city in options.data.cities" :key="city" :value="city">{{ city }}</option>
              </select>
            </label>

            <label class="flex flex-col gap-1">
              <span class="text-sm font-medium text-muted">{{ t('exchange.valid_for') }}</span>
              <select
                v-model="form.valid_for"
                class="rounded-card border border-border-subtle bg-surface px-3 py-2 text-sm"
              >
                <option v-for="window in options.data.valid_for" :key="window" :value="window">
                  {{ t(`exchange.window.${window}`) }}
                </option>
              </select>
            </label>
          </div>

          <label class="flex flex-col gap-1">
            <span class="text-sm font-medium text-muted">{{ t('exchange.your_email') }}</span>
            <input
              v-model="form.guest_email" type="email" autocomplete="email"
              class="rounded-card border border-border-subtle bg-surface px-3 py-2 text-sm"
            >
            <span v-if="errors.guest_email" class="text-sm text-accent-red">{{ errors.guest_email }}</span>
            <span v-else class="text-xs text-subtle">{{ t('exchange.email_note') }}</span>
          </label>

          <div class="hidden" aria-hidden="true">
            <label>Company<input v-model="form.company" type="text" tabindex="-1" autocomplete="off"></label>
          </div>

          <div>
            <AppButton type="submit" :disabled="submitting">
              {{ submitting ? t('travel.sending') : t('exchange.submit') }}
            </AppButton>
          </div>
        </form>
      </AppCard>

      <p class="mt-6 text-sm text-subtle">{{ t('exchange.privacy_note') }}</p>
    </div>
  </AppContainer>
</template>
