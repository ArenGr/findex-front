<script setup lang="ts">
withDefaults(defineProps<{ tone?: 'neutral' | 'buy' | 'sell' | 'accent' }>(), { tone: 'neutral' })
</script>

<template>
  <span
    class="inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium"
    :class="{
      'bg-surface-container text-muted': tone === 'neutral',
      'bg-primary/10 text-primary-dark': tone === 'buy',
      'bg-accent-red/10 text-accent-red': tone === 'sell',
      'bg-accent-yellow/20 text-ink': tone === 'accent',
    }"
  >
    <slot />
  </span>
</template>
