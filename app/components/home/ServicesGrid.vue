<script setup lang="ts">
/**
 * The four things Findex compares, ported from the old application's
 * services-grid blade component.
 *
 * Cards stay white; the tinted icon backdrop is enough to read as distinct per
 * category without turning the section into a rainbow. Below sm this is a
 * native CSS scroll-snap carousel - one card per swipe, with touch and
 * momentum scrolling free from the browser - rather than a cramped two-column
 * grid; at sm and up it is the plain grid.
 */
const { t } = useI18n()
const localePath = useLocalePath()

const services = [
  { key: 'currency_exchange', image: '/images/services/currency-exchange.webp', to: '/rates', border: 'border-currency-line', tint: 'bg-currency-tint' },
  { key: 'credit_card', image: '/images/services/credit-card.webp', to: '/banks', border: 'border-cards-line', tint: 'bg-cards-tint' },
  { key: 'insurance', image: '/images/services/insurance.webp', to: '/insurance/auto', border: 'border-insurance-line', tint: 'bg-insurance-tint' },
  { key: 'travel', image: '/images/services/travel.webp', to: '/tourism', border: 'border-travel-line', tint: 'bg-travel-tint' },
]

const track = ref<HTMLElement | null>(null)
const active = ref(0)

function scrollTo(index: number) {
  active.value = index
  track.value?.children[index]?.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' })
}

function onScroll(event: Event) {
  const el = event.target as HTMLElement
  active.value = Math.round(el.scrollLeft / el.clientWidth)
}
</script>

<template>
  <section class="border-t border-placeholder bg-white">
    <div class="site-container py-16">
      <div class="mx-auto max-w-2xl text-center">
        <span class="inline-flex items-center rounded-full bg-primary/10 px-4 py-1.5 text-xs font-semibold tracking-wide text-primary uppercase">
          {{ t('home.services.eyebrow') }}
        </span>
        <h2 class="mt-4 font-heading text-2xl font-bold text-ink lg:text-3xl">{{ t('home.services.heading') }}</h2>
        <p class="mt-3 text-sm leading-relaxed text-muted">{{ t('home.services.subtitle') }}</p>
      </div>

      <div class="mt-12">
        <div
          ref="track"
          class="-mx-4 flex snap-x snap-mandatory gap-5 overflow-x-auto px-4 pb-2 [-ms-overflow-style:none] [scrollbar-width:none] sm:mx-0 sm:grid sm:grid-cols-2 sm:gap-6 sm:overflow-visible sm:px-0 sm:pb-0 lg:grid-cols-4 [&::-webkit-scrollbar]:hidden"
          @scroll.passive="onScroll"
        >
          <NuxtLink
            v-for="service in services"
            :key="service.key"
            :to="localePath(service.to)"
            class="group relative flex w-full shrink-0 snap-center flex-col items-center justify-center gap-5 rounded-2xl border bg-white px-6 py-10 text-center shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-lg sm:w-auto sm:shrink"
            :class="service.border"
          >
            <span class="flex h-32 w-44 items-center justify-center rounded-2xl" :class="service.tint">
              <!--
                Deliberately not loading="lazy". This is the first section under
                the hero, so on most screens these four are at or just past the
                fold, and a lazy image is invisible to the preload scanner - the
                browser only discovers it after parsing, styling and laying out.
                That is why they used to blink in one after another while
                everything around them was already painted. They are ~12 KB each.

                fetchpriority="low" is the other half: eager, so the scanner
                sees them, but never ahead of the hero photo above them.
              -->
              <img
                :src="service.image"
                alt=""
                width="320"
                height="214"
                fetchpriority="low"
                class="h-25 w-40 object-contain transition duration-300 group-hover:scale-105"
              >
            </span>

            <div>
              <span class="font-semibold text-ink">{{ t(`home.services.${service.key}`) }}</span>
              <p class="mt-1.5 text-xs leading-relaxed text-muted">{{ t(`home.services.${service.key}_description`) }}</p>
            </div>

            <span class="absolute right-4 bottom-4 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-primary bg-primary text-white transition-colors duration-300 group-hover:bg-white group-hover:text-primary">
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" class="h-3 w-3 fill-none stroke-current">
                <path d="M7 17 17 7M9 7h8v8" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
              </svg>
            </span>
          </NuxtLink>
        </div>

        <!-- Swipe position, mobile only: the grid above needs no page indicator. -->
        <div class="mt-4 flex items-center justify-center gap-2 sm:hidden">
          <button
            v-for="(service, index) in services"
            :key="service.key"
            type="button"
            class="h-2 rounded-full transition-all"
            :class="index === active ? 'w-6 bg-primary' : 'w-2 bg-border-muted'"
            :aria-label="t('hero.go_to_slide', { n: index + 1 })"
            @click="scrollTo(index)"
          />
        </div>
      </div>
    </div>
  </section>
</template>
