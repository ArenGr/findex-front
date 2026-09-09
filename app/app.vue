<script setup lang="ts">
const { locale } = useI18n()

// The lang attribute is a real signal, and it has to be right on the server
// response, not applied after hydration.
useHead({
  htmlAttrs: computed(() => ({ lang: locale.value })),
})

useFontPreloads()
</script>

<template>
  <NuxtLayout>
    <NuxtPage />
  </NuxtLayout>
</template>
