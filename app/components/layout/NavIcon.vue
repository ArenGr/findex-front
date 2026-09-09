<script setup lang="ts">
/**
 * The duotone nav glyphs, ported from the old application's nav-icon
 * blade component.
 *
 * Colours are referenced as CSS custom properties, not hex, so these track the
 * @theme block in main.css - retune a brand colour there and the nav follows.
 * Tailwind emits every @theme entry on :root, which is what makes var()
 * resolve inside these presentation attributes.
 *
 * One hue per nav item, from the documented palette: the brand trio plus one
 * slide accent, which together give four distinguishable product areas. Each
 * glyph is its own colour at full strength for the stroke and 35% for the
 * fill, which is what makes them read as duotone without a tint token per hue.
 */
defineProps<{ name: 'rates' | 'banking' | 'insurance' | 'travel' | 'about' }>()

const hue = {
  rates: 'var(--color-primary)',
  ratesAlt: 'var(--color-accent-blue)',
  banking: 'var(--color-accent-blue)',
  insurance: 'var(--color-accent-yellow)',
  insuranceMark: 'var(--color-primary)',
  travel: 'var(--color-slide-blue)',
  // Neutral rather than a hue: About Us is not a product area, so it sits back
  // from the ones that are.
  about: 'var(--color-muted)',
}
</script>

<template>
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 24 24"
    fill="none"
    stroke-width="1.9"
    stroke-linecap="round"
    stroke-linejoin="round"
    aria-hidden="true"
    class="h-[18px] w-[18px] shrink-0"
  >
    <!-- Two currencies swapping, one arrow per colour -->
    <template v-if="name === 'rates'">
      <path d="M3.5 8.5h14l-3.2-3.2" :stroke="hue.rates" />
      <path d="M20.5 15.5h-14l3.2 3.2" :stroke="hue.ratesAlt" />
    </template>

    <!-- Bank facade: filled pediment over columns -->
    <template v-else-if="name === 'banking'">
      <path d="M3.5 9.8 12 4.5l8.5 5.3z" :fill="hue.banking" fill-opacity="0.35" :stroke="hue.banking" />
      <path d="M6.2 11v6.5M10.1 11v6.5M13.9 11v6.5M17.8 11v6.5" :stroke="hue.banking" />
      <path d="M3.8 19.6h16.4" :stroke="hue.banking" />
    </template>

    <!-- Shield, with the tick in green so "covered" reads instantly -->
    <template v-else-if="name === 'insurance'">
      <path d="M12 3.4 19 6v5.2c0 4.3-2.9 7.6-7 9.4-4.1-1.8-7-5.1-7-9.4V6z" :fill="hue.insurance" fill-opacity="0.35" :stroke="hue.insurance" />
      <path d="M9.2 11.9 11.3 14l3.6-3.7" :stroke="hue.insuranceMark" />
    </template>

    <!-- Globe -->
    <template v-else-if="name === 'travel'">
      <circle cx="12" cy="12" r="8.4" :fill="hue.travel" fill-opacity="0.35" :stroke="hue.travel" />
      <path d="M3.6 12h16.8" :stroke="hue.travel" />
      <path d="M12 3.6c2.4 2.5 2.4 14.3 0 16.8-2.4-2.5-2.4-14.3 0-16.8z" :stroke="hue.travel" />
    </template>

    <!-- Info -->
    <template v-else>
      <circle cx="12" cy="12" r="8.4" :fill="hue.about" fill-opacity="0.35" :stroke="hue.about" />
      <path d="M12 11.3v4.8" :stroke="hue.about" />
      <path d="M12 8.1h.01" :stroke="hue.about" />
    </template>
  </svg>
</template>
