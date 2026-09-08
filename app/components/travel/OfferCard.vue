<script setup lang="ts">
import type { TravelOffer } from '~/types/api'

/**
 * One holiday somebody is offering.
 *
 * The price leads, because it is what a traveller is comparing, but every
 * qualifier that changes what the price buys sits next to it - a cheaper
 * option without flights is not cheaper.
 */
defineProps<{ offer: TravelOffer, canSelect: boolean }>()
defineEmits<{ select: [number] }>()

const { t, locale } = useI18n()

const money = (amount: string, currency: string) =>
  new Intl.NumberFormat(locale.value, {
    style: 'currency', currency, maximumFractionDigits: 0,
  }).format(Number(amount))
</script>

<template>
  <AppCard
    class="h-full"
    :class="offer.is_selected && 'border-primary ring-1 ring-primary'"
  >
    <div class="flex items-start justify-between gap-3">
      <div class="min-w-0">
        <p class="tabular text-2xl font-bold text-ink">
          {{ money(offer.price_amount, offer.price_currency) }}
        </p>
        <p class="mt-1 truncate text-sm text-muted">{{ offer.organization.name }}</p>
      </div>

      <div class="flex shrink-0 flex-col items-end gap-1">
        <AppBadge v-if="offer.is_selected" tone="buy">{{ t('travel.offer_chosen') }}</AppBadge>
        <AppBadge v-if="offer.has_expired" tone="sell">{{ t('travel.offer_expired') }}</AppBadge>
      </div>
    </div>

    <p v-if="offer.offered_hotel_name" class="mt-3 text-base text-ink">
      {{ offer.offered_hotel_name }}
      <span v-if="offer.hotel_stars" class="text-accent-yellow" aria-hidden="true">
        {{ '★'.repeat(offer.hotel_stars) }}
      </span>
      <span v-if="offer.hotel_stars" class="sr-only">
        {{ t('travel.hotel.stars', { count: offer.hotel_stars }) }}
      </span>
    </p>

    <!-- Everything that changes what the price buys. -->
    <ul class="mt-3 flex flex-wrap gap-2">
      <li v-if="offer.flight_included !== null">
        <AppBadge :tone="offer.flight_included ? 'buy' : 'neutral'">
          {{ offer.flight_included ? t('travel.offer_flights_in') : t('travel.offer_flights_out') }}
        </AppBadge>
      </li>
      <li v-if="offer.meal_plan">
        <AppBadge>{{ t(`travel.meal.${offer.meal_plan === 'room_only' ? 'any' : offer.meal_plan}`) }}</AppBadge>
      </li>
      <li v-if="offer.transfer_included">
        <AppBadge>{{ t('travel.offer_transfer') }}</AppBadge>
      </li>
      <li v-if="offer.insurance_included">
        <AppBadge>{{ t('travel.offer_insurance') }}</AppBadge>
      </li>
    </ul>

    <p v-if="offer.inclusions" class="mt-3 whitespace-pre-line text-sm text-body-text">
      {{ offer.inclusions }}
    </p>

    <p v-if="offer.reply_text" class="mt-3 border-l-2 border-border-subtle pl-3 text-sm text-muted">
      {{ offer.reply_text }}
    </p>

    <p v-if="offer.promo_code" class="mt-3 text-sm">
      <span class="rounded bg-accent-yellow/20 px-2 py-0.5 font-medium text-ink">{{ offer.promo_code }}</span>
      <span v-if="offer.promo_note" class="ml-2 text-muted">{{ offer.promo_note }}</span>
    </p>

    <!-- Contact details only matter once they have chosen; showing four ways
         to reach eight agencies is how a comparison becomes a phone list. -->
    <div v-if="offer.is_selected && Object.keys(offer.contact).length > 0" class="mt-4 border-t border-border-subtle pt-3">
      <p class="text-xs font-medium text-muted">{{ t('travel.offer_contact') }}</p>
      <ul class="mt-1 flex flex-wrap gap-3 text-sm">
        <li v-for="(value, key) in offer.contact" :key="key">
          <a :href="key === 'phone' ? `tel:${value}` : '#'" class="text-primary hover:underline">{{ value }}</a>
        </li>
      </ul>
    </div>

    <AppButton
      v-if="canSelect && !offer.is_selected"
      class="mt-4"
      size="sm"
      variant="secondary"
      @click="$emit('select', offer.id)"
    >{{ t('travel.offer_choose') }}</AppButton>
  </AppCard>
</template>
