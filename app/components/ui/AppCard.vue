<script setup lang="ts">
/**
 * A bordered surface. Deliberately plain - border and radius already say
 * "separate object", so it carries no shadow. Lifting everything flattens the
 * hierarchy rather than creating one.
 */
withDefaults(defineProps<{ padded?: boolean }>(), { padded: true })
</script>

<template>
  <div class="rounded-card border border-border-subtle bg-surface" :class="padded && 'p-5'">
    <slot />
  </div>
</template>
