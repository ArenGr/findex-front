<script setup lang="ts">
import type { ExchangeRequestView } from '~/types/api'

/**
 * The requester's page: what the offices came back with.
 *
 * Offices are letters until one is accepted, and the page refreshes itself
 * while the request is open - an answer that arrives two minutes into a
 * fifteen-minute window is no use sitting behind a stale render.
 */
const route = useRoute()
const { t, locale } = useI18n()
const localePath = useLocalePath()
const api = useApi()

const id = computed(() => String(route.params.id))
const token = computed(() => (route.query.token ? String(route.query.token) : undefined))

const { data, error, refresh } = await useApiData<ExchangeRequestView>(
  `exchange-request-${id.value}`,
  `/exchange/requests/${id.value}`,
  () => ({ token: token.value }),
)

if (error.value) {
  throw createError({
    statusCode: error.value.status === 404 ? 404 : 500,
    statusMessage: error.value.message,
    fatal: true,
  })
}

const request = computed(() => data.value!.data)
const offers = computed(() => data.value!.meta.offers)
const progress = computed(() => data.value!.meta.progress)

const secondsLeft = computed(() => {
  if (!request.value.expires_at) return 0
  return Math.max(0, Math.floor((new Date(request.value.expires_at).getTime() - Date.now()) / 1000))
})

// Poll only while it is live, and stop the moment it is not.
let poll: ReturnType<typeof setInterval> | undefined

onMounted(() => {
  poll = setInterval(() => {
    if (!request.value.is_open) {
      if (poll) clearInterval(poll)
      return
    }
    refresh()
  }, 15_000)
})

onUnmounted(() => poll && clearInterval(poll))

const accepting = ref(false)

async function accept(offerId: number) {
  accepting.value = true

  try {
    await api.post(`/exchange/requests/${id.value}/offers/${offerId}/accept`, {})
    await refresh()
  }
  finally {
    accepting.value = false
  }
}

const money = (value: string | null) =>
  value === null ? '—' : new Intl.NumberFormat(locale.value, { maximumFractionDigits: 0 }).format(Number(value))

useFindexSeo({
  title: t('exchange.status_title'),
  description: t('exchange.status_meta'),
  path: `/exchange/${id.value}`,
  noindex: true,
})
</script>

<template>
  <AppContainer class="py-12 pb-24">
    <div class="mx-auto max-w-2xl">
      <div class="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p class="text-sm text-muted">{{ t('exchange.your_code') }}</p>
          <p class="tabular font-heading text-2xl font-bold text-ink">{{ request.code }}</p>
        </div>

        <CountdownPill v-if="request.is_open" :seconds-left="secondsLeft" />
        <AppBadge v-else>{{ t('exchange.closed') }}</AppBadge>
      </div>

      <AppCard class="mt-6">
        <dl class="grid gap-3 sm:grid-cols-2">
          <div>
            <dt class="text-xs text-muted">{{ t('exchange.amount') }}</dt>
            <dd class="tabular text-lg font-semibold text-ink">
              {{ money(request.amount) }} {{ request.currency }}
            </dd>
          </div>
          <div>
            <dt class="text-xs text-muted">{{ t('exchange.direction') }}</dt>
            <dd class="text-ink">
              {{ request.direction === 'selling' ? t('exchange.i_am_selling') : t('exchange.i_am_buying') }}
            </dd>
          </div>
          <div v-if="request.preferred_city">
            <dt class="text-xs text-muted">{{ t('exchange.city') }}</dt>
            <dd class="text-ink">{{ request.preferred_city }}</dd>
          </div>
        </dl>
      </AppCard>

      <p class="mt-4 text-sm text-muted">
        {{ t('exchange.progress', {
          contacted: progress.contacted,
          quoted: progress.quoted,
          declined: progress.declined,
        }) }}
      </p>

      <section class="mt-8">
        <h2 class="font-heading text-xl font-bold">{{ t('exchange.offers_heading') }}</h2>

        <ul v-if="offers.length > 0" class="mt-4 flex flex-col gap-3">
          <li v-for="(offer, index) in offers" :key="offer.id">
            <AppCard :class="offer.is_accepted && 'border-primary ring-1 ring-primary'">
              <div class="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p class="flex items-center gap-2">
                    <!-- A letter until accepted; the name only after. -->
                    <span class="flex size-7 items-center justify-center rounded-full bg-surface-container text-sm font-bold text-ink">
                      {{ offer.letter }}
                    </span>
                    <span v-if="offer.organization" class="font-medium text-ink">
                      {{ offer.organization.name }}
                    </span>
                    <AppBadge v-if="index === 0 && !offer.is_accepted" tone="buy">
                      {{ t('exchange.best_offer') }}
                    </AppBadge>
                    <AppBadge v-if="offer.is_accepted" tone="buy">{{ t('exchange.accepted') }}</AppBadge>
                  </p>

                  <p class="tabular mt-2 text-2xl font-bold text-ink">{{ offer.offered_rate }}</p>

                  <p v-if="offer.improvement" class="mt-1 text-sm text-primary">
                    {{ t('exchange.better_than_board', { amount: offer.improvement }) }}
                  </p>
                </div>

                <div class="text-right">
                  <p class="text-xs text-muted">{{ t('exchange.you_receive') }}</p>
                  <p class="tabular text-lg font-semibold text-ink">{{ money(offer.total_amd) }} AMD</p>
                </div>
              </div>

              <p v-if="offer.reply_text" class="mt-3 border-l-2 border-border-subtle pl-3 text-sm text-muted">
                {{ offer.reply_text }}
              </p>

              <AppButton
                v-if="request.is_open && !offer.is_accepted"
                class="mt-4" size="sm" :disabled="accepting"
                @click="accept(offer.id)"
              >{{ t('exchange.accept') }}</AppButton>
            </AppCard>
          </li>
        </ul>

        <AppCard v-else class="mt-4 text-center">
          <p class="text-base text-muted">
            {{ request.is_open ? t('exchange.waiting') : t('exchange.none_came_back') }}
          </p>
        </AppCard>
      </section>

      <p class="mt-8 text-center text-sm">
        <NuxtLink :to="localePath('/exchange')" class="text-accent-blue hover:underline">
          {{ t('exchange.new_request') }}
        </NuxtLink>
      </p>
    </div>
  </AppContainer>
</template>
