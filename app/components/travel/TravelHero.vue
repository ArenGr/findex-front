<script setup lang="ts">
const { t } = useI18n()
</script>

<template>
  <section class="relative isolate overflow-hidden">
    <!-- The photograph. Absolutely positioned and object-cover, so it fills
         the hero at any aspect ratio and is never letterboxed. -->
    <picture>
      <source
        media="(max-width: 639px)"
        type="image/avif"
        srcset="/images/travel/hero-mobile-640.avif 640w, /images/travel/hero-mobile-900.avif 900w, /images/travel/hero-mobile-1080.avif 1080w"
        sizes="100vw"
      >
      <source
        media="(max-width: 639px)"
        type="image/webp"
        srcset="/images/travel/hero-mobile-640.webp 640w, /images/travel/hero-mobile-900.webp 900w, /images/travel/hero-mobile-1080.webp 1080w"
        sizes="100vw"
      >
      <source
        type="image/avif"
        srcset="/images/travel/hero-photo-900.avif 900w, /images/travel/hero-photo-1420.avif 1420w"
        sizes="100vw"
      >
      <source
        type="image/webp"
        srcset="/images/travel/hero-photo-900.webp 900w, /images/travel/hero-photo-1420.webp 1420w"
        sizes="100vw"
      >
      <img
        src="/images/travel/hero-photo-1420.webp"
        alt=""
        fetchpriority="high"
        decoding="async"
        class="absolute inset-0 -z-10 size-full object-cover object-[70%_center]"
      >
    </picture>

    <!-- The wash. Opaque at the left, gone by roughly the middle on a wide
         screen; a gentler, taller version on a narrow one where the copy has
         to sit over more of the picture. -->
    <div
      class="absolute inset-0 -z-10 bg-gradient-to-b from-surface/85 via-surface/45 to-surface/80 sm:bg-gradient-to-r sm:from-surface sm:via-surface/80 sm:via-35% sm:to-transparent sm:to-70%"
      aria-hidden="true"
    />

    <AppContainer class="relative">
      <div class="max-w-xl py-20 lg:py-28">
        <p class="text-sm font-semibold uppercase tracking-[0.14em] text-primary">
          {{ t('travel.hero_eyebrow') }}
        </p>

        <h1 class="mt-4 font-heading text-3xl font-bold leading-tight text-ink lg:text-4xl">
          {{ t('travel.hero_heading') }}
        </h1>

        <p class="mt-4 max-w-[46ch] text-lg leading-relaxed text-body-text">
          {{ t('travel.hero_subheading') }}
        </p>

        <ul class="mt-8 flex flex-col gap-3">
          <li v-for="key in ['free', 'once', 'compare']" :key="key" class="flex items-start gap-3">
            <span
              class="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-primary text-xs text-white"
              aria-hidden="true"
            >✓</span>
            <span class="text-base text-body-text">{{ t(`travel.hero_point_${key}`) }}</span>
          </li>
        </ul>

        <p class="mt-8">
          <a href="#request" class="inline-flex items-center gap-2 rounded-card bg-primary px-6 py-3 text-base font-medium text-white transition-colors hover:bg-primary-dark">
            {{ t('travel.hero_cta') }}
          </a>
        </p>
      </div>
    </AppContainer>
  </section>
</template>
