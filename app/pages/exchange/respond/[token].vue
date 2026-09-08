<script setup lang="ts">
import type { ExchangeOfficeView } from '~/types/api'
import { FindexApiError } from '~/composables/useApi'

/**
 * The office's page.
 *
 * One number to enter, against a clock. Their own posted rate arrives
 * pre-filled because the question is "will you beat this?" and making them
 * look it up is asking them to do work already done.
 */
const route = useRoute()
const { t, locale } = useI18n()
const api = useApi()

const token = computed(() => String(route.params.token))

const { data, error, refresh } = await useApiData<ExchangeOfficeView>(
  `exchange-office-${token.value}`,
  `/exchange/respond/${token.value}`,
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

const offeredRate = ref(view.value.your_offer.offered_rate ?? view.value.your_posted_rate ?? '')
const replyText = ref(view.value.your_offer.reply_text ?? '')

const submitting = ref(false)
const errors = ref<Record<string, string>>({})
const failure = ref('')
const sent = ref(false)

const money = (value: string | null) =>
  value === null ? '—' : new Intl.NumberFormat(locale.value, { maximumFractionDigits: 0 }).format(Number(value))

/** What the office would pay out, so the number means something concrete. */
const total = computed(() => {
  const rate = Number(offeredRate.value)
  if (!rate || Number.isNaN(rate)) return null
  return String(rate * Number(view.value.request.amount))
})

async function submit() {
  submitting.value = true
  errors.value = {}
  failure.value = ''
  sent.value = false

  try {
    await api.post(`/exchange/respond/${token.value}`, {
      offered_rate: Number(offeredRate.value),
      posted_rate: view.value.your_posted_rate ? Number(view.value.your_posted_rate) : undefined,
      reply_text: replyText.value || undefined,
    })

    sent.value = true
    await refresh()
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

async function decline() {
  submitting.value = true

  try {
    await api.post(`/exchange/respond/${token.value}/decline`, {})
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
  title: t('exchange.office_title'),
  description: t('exchange.office_meta'),
  path: `/exchange/respond/${token.value}`,
  noindex: true,
})
</script>

<template>
  <AppContainer class="py-12 pb-24">
    <div class="mx-auto max-w-xl">
      <div class="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p class="text-sm text-muted">{{ view.organization.name }}</p>
          <p class="tabular font-heading text-xl font-bold text-ink">{{ view.request.code }}</p>
        </div>
        <CountdownPill v-if="meta.is_open" :seconds-left="meta.seconds_left" />
        <AppBadge v-else>{{ t('exchange.closed') }}</AppBadge>
      </div>

      <AppCard class="mt-6">
        <p class="text-base text-body-text">
          {{ t(view.request.office_side === 'buying' ? 'exchange.office_buying' : 'exchange.office_selling', {
            amount: money(view.request.amount),
            currency: view.request.currency,
          }) }}
        </p>

        <dl class="mt-4 grid gap-3 sm:grid-cols-2">
          <div v-if="view.your_posted_rate">
            <dt class="text-xs text-muted">{{ t('exchange.your_board') }}</dt>
            <dd class="tabular text-lg font-semibold text-ink">{{ view.your_posted_rate }}</dd>
          </div>
          <div v-if="view.request.preferred_city">
            <dt class="text-xs text-muted">{{ t('exchange.city') }}</dt>
            <dd class="text-ink">{{ view.request.preferred_city }}</dd>
          </div>
        </dl>

        <p v-if="view.request.notes" class="mt-4 border-t border-border-subtle pt-3 text-sm text-body-text">
          {{ view.request.notes }}
        </p>
      </AppCard>

      <div
        v-if="!meta.is_open"
        class="mt-6 rounded-card bg-surface-container px-4 py-3 text-sm text-muted"
      >{{ t('exchange.office_closed') }}</div>

      <div
        v-else-if="view.status === 'declined'"
        class="mt-6 rounded-card bg-surface-container px-4 py-3 text-sm text-muted"
      >{{ t('exchange.office_declined') }}</div>

      <form v-else class="mt-6" novalidate @submit.prevent="submit">
        <p v-if="sent" class="mb-4 rounded-card bg-primary/10 px-4 py-3 text-sm text-primary-dark">
          {{ t('exchange.office_sent') }}
        </p>
        <p v-if="failure" class="mb-4 rounded-card bg-accent-red/10 px-4 py-3 text-sm text-accent-red">
          {{ failure }}
        </p>

        <AppCard>
          <label class="flex flex-col gap-1">
            <span class="text-sm font-medium text-muted">{{ t('exchange.your_rate') }}</span>
            <input
              v-model="offeredRate" type="number" step="0.0001" inputmode="decimal"
              class="tabular rounded-card border border-border-subtle bg-surface px-3 py-2 text-lg"
            >
            <span v-if="errors.offered_rate" class="text-sm text-accent-red">{{ errors.offered_rate }}</span>
          </label>

          <p v-if="total" class="mt-2 text-sm text-muted">
            {{ t('exchange.office_total', { amount: money(total) }) }}
          </p>

          <label class="mt-4 flex flex-col gap-1">
            <span class="text-sm font-medium text-muted">{{ t('exchange.office_note') }}</span>
            <textarea
              v-model="replyText" rows="2"
              class="rounded-card border border-border-subtle bg-surface px-3 py-2 text-sm"
              :placeholder="t('exchange.office_note_placeholder')"
            />
          </label>
        </AppCard>

        <div class="mt-6 flex flex-wrap items-center justify-between gap-3">
          <button
            type="button" class="text-sm text-muted hover:text-accent-red"
            :disabled="submitting" @click="decline"
          >{{ t('exchange.office_decline') }}</button>

          <AppButton type="submit" :disabled="submitting">
            {{ submitting ? t('travel.sending') : t('exchange.office_submit') }}
          </AppButton>
        </div>
      </form>
    </div>
  </AppContainer>
</template>
