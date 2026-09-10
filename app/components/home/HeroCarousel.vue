<script setup lang="ts">
/**
  * One slide per product area. All four are laid out from the first paint,
  * stacked in one grid cell, so nothing resizes when the rotation starts.
  */
const { t } = useI18n()
const localePath = useLocalePath()
const slideCopy = useMessages().list('hero.slides')

const slides = computed(() => [
  {
    // Mortgages, not the hub: it is the one with a real comparison.
    to: localePath('/banks/mortgages'),
    photo: '/images/hero/slide-1.jpg',
    badge: 'bg-slide-green-pastel text-ink',
    button: 'bg-slide-green text-white hover:bg-primary-dark',
    dot: 'bg-slide-green',
    blob: 'bg-slide-green/20',
  },
  {
    to: localePath('/rates'),
    photo: '/images/hero/slide-2.jpg',
    badge: 'bg-slide-blue text-ink',
    button: 'bg-slide-blue text-ink hover:opacity-90',
    dot: 'bg-slide-blue',
    blob: 'bg-slide-blue/40',
  },
  {
    to: localePath('/insurance/auto'),
    photo: '/images/hero/slide-4.jpg',
    badge: 'bg-slide-pink text-ink',
    button: 'bg-slide-pink text-ink hover:opacity-90',
    dot: 'bg-slide-pink',
    blob: 'bg-slide-pink/40',
  },
  {
    to: localePath('/tourism'),
    photo: '/images/hero/slide-5.jpg',
    badge: 'bg-slide-purple text-ink',
    button: 'bg-slide-purple text-ink hover:opacity-90',
    dot: 'bg-slide-purple',
    blob: 'bg-slide-purple/40',
  },
].map((slide, index) => ({ ...slide, copy: slideCopy.value[index] ?? {} })))

const active = ref(0)

/** Client-only, paused on a hidden tab, off entirely for reduced motion. */
onMounted(() => {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    return
  }

  const timer = setInterval(() => {
    if (!document.hidden) {
      active.value = (active.value + 1) % slides.value.length
    }
  }, 6000)

  onBeforeUnmount(() => clearInterval(timer))
})
</script>

<template>
  <section class="site-container py-16">
    <div class="relative grid">
      <div
        v-for="(slide, index) in slides"
        :key="index"
        :inert="index !== active"
        class="col-start-1 row-start-1 grid grid-cols-1 items-center gap-12 transition-opacity duration-700 ease-in-out lg:grid-cols-2"
        :class="index === active ? 'opacity-100' : 'opacity-0'"
      >
        <div>
          <span class="relative inline-flex rounded-full px-4 py-2 text-sm font-medium shadow-sm" :class="slide.badge">
            {{ slide.copy.badge }}
            <span class="absolute -bottom-1.5 left-6 h-3 w-3 rotate-45" :class="slide.badge" />
          </span>

          <!-- No larger: Armenian and Russian headings would wrap to four
               lines and push the CTAs off screen. -->
          <component
            :is="index === 0 ? 'h1' : 'p'"
            class="mt-6 font-heading text-3xl leading-tight font-bold break-words text-ink lg:text-4xl"
          >
            {{ slide.copy.heading }}
          </component>

          <p class="mt-4 max-w-md text-sm leading-relaxed text-muted">{{ slide.copy.paragraph }}</p>

          <div class="mt-8 flex flex-wrap items-center gap-4">
            <NuxtLink
              :to="slide.to"
              class="px-6 py-3 text-sm font-medium shadow-sm transition duration-300 hover:-translate-y-0.5 hover:shadow-md"
              :class="slide.button"
            >
              {{ slide.copy.cta }}
            </NuxtLink>
            <NuxtLink :to="localePath('/compare')" class="btn btn-secondary">
              {{ t('common.compare_banks') }}
            </NuxtLink>
          </div>
        </div>

        <div class="relative">
          <!-- The overhang must stay inside the column's 16px phone padding. -->
          <div class="absolute inset-x-6 top-6 -right-3 -bottom-6 rounded-3xl sm:-right-6" :class="slide.blob" />

          <div class="overflow-hidden rounded-3xl shadow-xl">
            <img
              :src="slide.photo"
              :alt="slide.copy.alt"
              width="775"
              height="431"
              :loading="index === 0 ? 'eager' : 'lazy'"
              :fetchpriority="index === 0 ? 'high' : undefined"
              class="h-auto w-full object-cover"
            >
          </div>
        </div>
      </div>

      <div class="mt-8 flex items-center gap-2">
        <button
          v-for="(slide, index) in slides"
          :key="index"
          type="button"
          class="h-2 rounded-full transition-all"
          :class="index === active ? `${slide.dot} w-6` : 'w-2 bg-border-muted'"
          :aria-label="t('hero.go_to_slide', { n: index + 1 })"
          @click="active = index"
        />
      </div>
    </div>
  </section>
</template>
