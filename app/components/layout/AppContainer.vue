<script setup lang="ts">
/**
 * The site's one column: 1360px, gutters widening with the viewport.
 *
 * Measured, not Tailwind's container - a page that sets its own max-width
 * drifts out of alignment with every other page's header and footer.
 */
withDefaults(defineProps<{ as?: string }>(), { as: 'div' })
</script>

<template>
  <component :is="as" class="site-container">
    <slot />
  </component>
</template>
