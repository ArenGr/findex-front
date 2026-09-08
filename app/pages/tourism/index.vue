<script setup lang="ts">
import type { TravelOptions } from '~/types/api'

/**
 * The travel request page.
 *
 * URL kept as /tourism - it is what the live site publishes and what is
 * indexed. The nav calls it Travel, which is what people call it; the two do
 * not have to agree, and changing the URL would cost the page its history for
 * nothing.
 */
const { t, locale } = useI18n()

const { data: options } = await useApiData<TravelOptions>(
  'travel-options',
  '/travel/options',
  () => ({ locale: locale.value }),
)

useFindexSeo({
  title: t('travel.meta_title'),
  description: t('travel.meta_description'),
  path: '/tourism',
})

useJsonLd({
  '@context': 'https://schema.org',
  '@type': 'Service',
  name: t('travel.meta_title'),
  description: t('travel.meta_description'),
  areaServed: 'AM',
  provider: { '@type': 'Organization', name: 'Findex' },
})
</script>

<template>
  <div>
    <TravelHero />

    <AppContainer class="py-14">
      <div class="grid gap-8 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <div>
          <h2 class="font-heading text-2xl font-bold">{{ t('travel.form_heading') }}</h2>
          <p class="mt-2 max-w-[55ch] text-base text-muted">{{ t('travel.form_subheading') }}</p>

          <div class="mt-6">
            <TravelWizard v-if="options" :options="options" />
          </div>
        </div>

        <aside class="lg:pt-16">
          <h2 class="font-heading text-lg font-semibold">{{ t('travel.how_heading') }}</h2>

          <ol class="mt-4 flex flex-col gap-5">
            <li v-for="n in 3" :key="n" class="flex gap-3">
              <span
                class="flex size-7 shrink-0 items-center justify-center rounded-full bg-primary/10 text-sm font-semibold text-primary-dark"
                aria-hidden="true"
              >{{ n }}</span>
              <div>
                <h3 class="text-base font-medium text-ink">{{ t(`travel.how_${n}_title`) }}</h3>
                <p class="mt-1 text-sm text-muted">{{ t(`travel.how_${n}_body`) }}</p>
              </div>
            </li>
          </ol>

          <p class="mt-8 rounded-card bg-surface-container-low p-4 text-sm text-muted">
            {{ t('travel.privacy_note') }}
          </p>
        </aside>
      </div>
    </AppContainer>
  </div>
</template>
