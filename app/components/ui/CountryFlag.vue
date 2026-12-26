<script setup lang="ts">
import getUnicodeFlagIcon from "country-flag-icons/unicode";

type CountryCode = "AM" | "US" | "RU";

const props = defineProps<{
  country: CountryCode;
}>();

const flag = computed(() => getUnicodeFlagIcon(props.country));
</script>

<template>
  <span
    role="img"
    :aria-label="`${props.country} flag`"
    class="inline-block text-base leading-none"
  >
    {{ flag }}
  </span>
</template>
