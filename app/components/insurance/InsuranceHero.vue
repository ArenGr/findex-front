<script setup lang="ts">
/**
 * The insurance hero, built out of the home page's insurance card: the same
 * umbrella-and-shield, the same cream ground and gold hairline.
 */
defineProps<{
  insurers: Array<{ slug: string, name: string }>
  available: boolean
}>()

const { t } = useI18n()

const points = ['free', 'same', 'private'] as const
</script>

<template>
  <section class="border-b border-insurance-line bg-insurance-tint">
    <AppContainer>
      <div class="grid items-center gap-10 py-14 lg:grid-cols-[minmax(0,1fr)_360px] lg:gap-16 lg:py-16">
        <!-- The card's tile, lifted out of the grid and inverted: white on
             cream here, cream on white there. -->
        <div class="order-first flex justify-center lg:order-last lg:justify-end">
          <span
            class="flex w-full max-w-[280px] items-center justify-center rounded-3xl border border-insurance-line bg-white px-7 py-6 shadow-[0_4px_20px_rgb(0_0_0/0.05)] lg:max-w-none lg:px-8 lg:py-7"
          >
            <img
              src="/images/services/insurance.webp"
              alt=""
              width="320"
              height="214"
              fetchpriority="high"
              class="h-auto w-full max-w-[260px]"
            >
          </span>
        </div>

        <div class="min-w-0">
          <h1 class="font-heading text-3xl leading-tight font-bold break-words text-ink sm:text-4xl lg:text-5xl">
            {{ t('insurance.heading') }}
          </h1>

          <p class="mt-4 max-w-[52ch] text-base leading-relaxed break-words text-body-text lg:text-lg lg:leading-8">
            {{ t('insurance.subheading', { count: insurers.length }) }}
          </p>

          <ul class="mt-7 flex flex-col gap-3">
            <li v-for="point in points" :key="point" class="flex items-start gap-3">
              <span
                class="mt-1 flex size-5 shrink-0 items-center justify-center rounded-full bg-primary text-[0.7rem] text-white"
                aria-hidden="true"
              >✓</span>
              <span class="text-base text-body-text">{{ t(`insurance.hero_point_${point}`) }}</span>
            </li>
          </ul>

          <p v-if="available" class="mt-8">
            <a href="#request" class="btn btn-primary px-7 text-base">{{ t('insurance.submit') }}</a>
          </p>
        </div>
      </div>

      <!-- Who does the pricing, named before anyone types a plate. -->
      <div v-if="insurers.length > 0" class="flex flex-wrap items-center gap-x-3 gap-y-2 border-t border-insurance-line py-5">
        <span class="text-sm font-medium text-muted">{{ t('insurance.priced_by') }}</span>
        <span
          v-for="insurer in insurers"
          :key="insurer.slug"
          class="rounded-full border border-insurance-line bg-white px-3 py-1 text-xs text-ink"
        >{{ insurer.name }}</span>
      </div>
    </AppContainer>
  </section>
</template>
