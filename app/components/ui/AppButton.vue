<script setup lang="ts">
withDefaults(defineProps<{
  variant?: 'primary' | 'secondary' | 'ghost'
  size?: 'sm' | 'md'
  as?: string
  disabled?: boolean
}>(), {
  variant: 'primary',
  size: 'md',
  as: 'button',
})
</script>

<template>
  <component
    :is="as"
    :disabled="disabled || undefined"
    class="inline-flex items-center justify-center rounded-card font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-50"
    :class="[
      size === 'sm' ? 'px-3 py-1.5 text-sm' : 'px-5 py-2.5 text-base',
      {
        'bg-primary text-white hover:bg-primary-dark': variant === 'primary',
        'border border-border-subtle bg-surface text-ink hover:bg-surface-container-low': variant === 'secondary',
        'text-muted hover:bg-surface-container-low hover:text-ink': variant === 'ghost',
      },
    ]"
  >
    <slot />
  </component>
</template>
