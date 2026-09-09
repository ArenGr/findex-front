<script setup lang="ts">
/**
 * The "why Findex" band, ported from the old application's trust-section
 * blade component: a decorative composition of the four things the site
 * compares, beside the claim and three figures backing it.
 *
 * The figures are real counts from the API, not written down here. A stat
 * that says "40 banks" while the directory lists twelve is worse than no
 * stat at all.
 */
const props = defineProps<{ organizations: number, currencies: number }>()

const { t } = useI18n()
const localePath = useLocalePath()
const pillarLabels = useMessages().values('about.hero.pillars')

// Four of the five About pillars - mortgages is left out here because the
// composition is a 2x2 grid, and it is the one already covered by "cards".
const pillars = computed(() => [
  { label: pillarLabels.value[0], color: 'slide-green' },
  { label: pillarLabels.value[1], color: 'slide-blue' },
  { label: pillarLabels.value[4], color: 'accent-blue' },
  { label: pillarLabels.value[3], color: 'slide-pink' },
])

const stats = computed(() => [
  { value: `+${props.organizations}`, label: t('about.stats.banks_label') },
  { value: `+${props.currencies}`, label: t('about.stats.currencies_label') },
  { value: t('about.stats.realtime_value'), label: t('about.stats.realtime_label') },
])
</script>

<template>
  <section class="border-t border-placeholder bg-primary/5">
    <div class="site-container grid grid-cols-1 items-center gap-12 py-16 lg:grid-cols-2">
      <div class="relative mx-auto w-full max-w-sm">
        <!-- -inset-3 below sm: the column pads 16px on a phone, so a 24px
             bleed on every side escapes the viewport and scrolls the page. -->
        <div class="absolute -inset-3 -z-10 rounded-[2rem] bg-slide-purple/20 sm:-inset-6" />
        <div class="grid grid-cols-2 gap-4">
          <div
            v-for="(pillar, index) in pillars"
            :key="pillar.label"
            class="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-placeholder/60"
            :class="index % 2 === 1 && 'mt-6'"
          >
            <span class="flex h-10 w-10 items-center justify-center rounded-full bg-placeholder/20">
              <span class="h-4 w-4 rounded-full" :style="{ backgroundColor: `var(--color-${pillar.color})` }" />
            </span>
            <p class="mt-3 text-sm font-semibold break-words text-ink">{{ pillar.label }}</p>
          </div>
        </div>
      </div>

      <div>
        <span class="inline-flex items-center rounded-full bg-primary/10 px-4 py-1.5 text-xs font-semibold tracking-wide text-primary uppercase">
          {{ t('home.trust.eyebrow') }}
        </span>

        <h2 class="mt-4 font-heading text-2xl font-bold text-ink lg:text-3xl">
          {{ t('home.trust.heading_prefix') }} <span class="text-primary">Findex</span>
        </h2>
        <p class="mt-4 max-w-xl text-sm leading-relaxed text-muted">{{ t('home.trust.body') }}</p>

        <!-- Two columns below sm: three left each card too narrow, and a long
             translated value ("Իրական ժամանակում") overflowed it. -->
        <div class="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3">
          <div
            v-for="stat in stats"
            :key="stat.label"
            class="rounded-2xl border border-primary/20 bg-white px-2 py-5 text-center shadow-sm sm:px-4"
          >
            <p class="font-heading text-lg font-bold break-words text-primary sm:text-xl">{{ stat.value }}</p>
            <p class="mt-1 text-xs font-medium break-words text-muted">{{ stat.label }}</p>
          </div>
        </div>

        <NuxtLink :to="localePath('/about')" class="btn btn-primary group mt-8">
          {{ t('common.learn_more') }}
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" class="h-4 w-4 fill-none stroke-current transition-transform duration-300 group-hover:translate-x-1">
            <path d="M5 12h14M13 6l6 6-6 6" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" />
          </svg>
        </NuxtLink>
      </div>
    </div>
  </section>
</template>
