<script setup lang="ts">
/**
 * The site's button.
 *
 * Styling lives in the `btn` utilities rather than here, so this and any
 * plain `<button class="btn btn-primary">` in a template are the same button.
 * That was the point of those utilities in the old application: before them
 * there were three paddings and five radii in circulation.
 */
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
    class="btn"
    :class="[
      variant === 'primary' && 'btn-primary',
      variant === 'secondary' && 'btn-secondary',
      variant === 'ghost' && 'btn-ghost',
      // A smaller button is the same button, tightened - not a different one.
      size === 'sm' && variant !== 'ghost' && 'min-h-9 px-4 text-[0.8125rem]',
    ]"
  >
    <slot />
  </component>
</template>
