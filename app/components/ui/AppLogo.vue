<script setup lang="ts">
withDefaults(
  defineProps<{
    size?: "sm" | "md" | "lg";
  }>(),
  {
    size: "md",
  },
);

const localePath = useLocalePath();

const sizes = {
  sm: "h-6",
  md: "h-8",
  lg: "h-10",
};
</script>
<template>
  <NuxtLink
    :to="localePath('/')"
    class="flex h-8 w-30.25 shrink-0 items-center"
    aria-label="Findex home"
  >
    <img
      src="/images/logo/logo.png"
      alt="Findex"
      :class="[sizes[size], 'w-auto']"
    />
  </NuxtLink>
</template>
