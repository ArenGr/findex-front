<script setup lang="ts">
/** The site's one content width. Every page sits inside this. */
withDefaults(defineProps<{ as?: string }>(), { as: 'div' })
</script>

<template>
  <component :is="as" class="mx-auto w-full max-w-(--container-findex) px-4 sm:px-6 lg:px-8">
    <slot />
  </component>
</template>
