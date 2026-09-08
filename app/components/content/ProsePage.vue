<script setup lang="ts">
/**
 * The shell every static page sits in.
 *
 * One column at reading width, one heading, one lead paragraph. These pages
 * exist to be read rather than operated, so they get typography and space and
 * nothing else - and sharing the shell means the ten of them cannot drift into
 * ten slightly different layouts.
 */
defineProps<{ heading: string, intro?: string, wide?: boolean }>()
</script>

<template>
  <AppContainer class="py-14 pb-24">
    <div :class="wide ? 'max-w-4xl' : 'max-w-2xl'">
      <h1 class="font-heading text-3xl font-bold lg:text-4xl">{{ heading }}</h1>
      <p v-if="intro" class="mt-4 text-lg leading-relaxed text-muted">{{ intro }}</p>

      <div class="mt-10">
        <slot />
      </div>
    </div>
  </AppContainer>
</template>
