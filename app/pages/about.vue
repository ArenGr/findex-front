<script setup lang="ts">
import type { OrganizationDirectory } from '~/types/api'

/**
  * Tinted hero, then mission, values, stats, how-it-works, closing band.
  * Copy comes from the message files, so adding one puts it on the page.
  */
const { t } = useI18n()
const localePath = useLocalePath()
const messages = useMessages()

const pillarLabels = messages.values('about.hero.pillars')
const valueEntries = messages.group('about.values', ['title'])
const steps = messages.group('about.how_it_works.steps')

// Tailwind cannot see a runtime class name, so these go through the CSS var.
const PILLAR_COLORS = ['slide-green', 'slide-blue', 'slide-yellow', 'slide-pink', 'accent-blue']
const VALUE_COLORS = ['slide-green', 'slide-blue', 'accent-yellow']

const pillars = computed(() =>
  pillarLabels.value.map((label, index) => ({ label, color: PILLAR_COLORS[index] ?? 'slide-green' })),
)

const values = computed(() =>
  valueEntries.value.map((entry, index) => ({ ...entry, color: VALUE_COLORS[index] ?? 'slide-green' })),
)

// Live totals, so the page cannot claim more banks than it lists.
const { data: directory } = await useApiData<OrganizationDirectory>(
  'about-directory-total',
  '/organizations',
  () => ({ per_page: 1 }),
)

const { data: currencies } = await useApiData<{ data: unknown[] }>('currencies', '/currencies')

const stats = computed(() => [
  { value: String(directory.value?.pagination.total ?? 0), label: t('about.stats.banks_label') },
  { value: String(currencies.value?.data.length ?? 0), label: t('about.stats.currencies_label') },
  { value: t('about.stats.realtime_value'), label: t('about.stats.realtime_label') },
])

useFindexSeo({
  title: t('page_meta.about_title'),
  description: t('page_meta.about_description'),
  path: '/about',
})
</script>

<template>
  <div>
    <!-- overflow-hidden, unlike PageHero: the backdrop bleeds past the edge. -->
    <section class="overflow-hidden border-b border-placeholder bg-primary/5">
      <div class="site-container grid grid-cols-1 items-center gap-12 py-20 lg:grid-cols-2">
        <div>
          <h1 class="font-heading text-3xl leading-tight font-bold break-words text-ink sm:text-4xl">
            {{ t('about.hero.title') }}
          </h1>
          <p class="mt-4 max-w-md text-base leading-relaxed text-muted">{{ t('about.hero.subtitle') }}</p>
        </div>

        <!-- The five things Findex compares. -->
        <div class="relative mx-auto w-full max-w-sm">
          <!-- -inset-3 below sm, or the bleed escapes the phone's padding. -->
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
      </div>
    </section>

    <section class="site-container py-16">
      <h2 class="font-heading text-xl font-semibold text-ink">{{ t('about.mission.title') }}</h2>
      <p class="mt-4 max-w-3xl text-sm leading-relaxed whitespace-pre-line text-body-text">
        {{ t('about.mission.body') }}
      </p>
    </section>

    <section class="border-t border-placeholder bg-white">
      <div class="site-container py-16">
        <h2 class="font-heading text-xl font-semibold text-ink">{{ t('about.values.title') }}</h2>

        <div class="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-3">
          <div v-for="value in values" :key="value.key" class="rounded-2xl border border-placeholder p-6">
            <span class="flex h-9 w-9 items-center justify-center rounded-full bg-placeholder/20">
              <span class="h-3 w-3 rounded-full" :style="{ backgroundColor: `var(--color-${value.color})` }" />
            </span>
            <h3 class="mt-4 font-heading text-base font-semibold text-ink">{{ value.title }}</h3>
            <p class="mt-2 text-sm leading-relaxed text-muted">{{ value.body }}</p>
          </div>
        </div>
      </div>
    </section>

    <section class="border-t border-placeholder">
      <div class="site-container py-16">
        <div class="grid grid-cols-1 gap-8 sm:grid-cols-3">
          <div v-for="stat in stats" :key="stat.label">
            <p class="font-heading text-3xl font-bold text-primary">{{ stat.value }}</p>
            <p class="mt-1 text-sm text-muted">{{ stat.label }}</p>
          </div>
        </div>
      </div>
    </section>

    <section class="border-t border-placeholder bg-white">
      <div class="site-container py-16">
        <h2 class="font-heading text-xl font-semibold text-ink">{{ t('about.how_it_works.title') }}</h2>

        <div class="mt-8 grid grid-cols-1 gap-8 sm:grid-cols-3">
          <div v-for="step in steps" :key="step.key">
            <span class="flex h-8 w-8 items-center justify-center rounded-full bg-accent-yellow text-sm font-bold text-ink">
              {{ step.key }}
            </span>
            <h3 class="mt-4 font-heading text-base font-semibold text-ink">{{ step.title }}</h3>
            <p class="mt-2 text-sm leading-relaxed text-muted">{{ step.body }}</p>
          </div>
        </div>
      </div>
    </section>

    <!-- Pointed at /rates until accounts are migrated. -->
    <section class="border-t border-placeholder bg-primary/5">
      <div class="site-container py-16 text-center">
        <h2 class="font-heading text-xl font-semibold text-ink">{{ t('about.cta.title') }}</h2>
        <p class="mx-auto mt-2 max-w-xl text-sm text-muted">{{ t('about.cta.subtitle_authenticated') }}</p>
        <AppButton class="mt-6" :as="'a'" :href="localePath('/rates')">
          {{ t('about.cta.button_authenticated') }}
        </AppButton>
      </div>
    </section>
  </div>
</template>
