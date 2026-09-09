<script setup lang="ts">
/**
 * The canonical Findex content card: soft ambient shadow, generous radius,
 * white ground.
 *
 * The radius and the shadow are the card - a hairline-bordered box with a
 * small radius reads as a different site entirely, which is what the first
 * pass of this migration shipped.
 */
withDefaults(defineProps<{ padded?: boolean }>(), { padded: true })
</script>

<template>
  <div class="card-surface" :class="padded && 'p-6 sm:p-8'">
    <slot />
  </div>
</template>
