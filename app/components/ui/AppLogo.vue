<script setup lang="ts">
const localePath = useLocalePath();
</script>

<template>
  <NuxtLink
    :to="localePath('/')"
    class="inline-flex w-fit shrink-0"
    aria-label="Findex home"
  >
    <img
      src="/images/logo/logo.png"
      alt="Findex"
      class="h-4 w-auto sm:h-6 lg:h-8"
    />
  </NuxtLink>
</template>
