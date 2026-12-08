<script setup lang="ts">
type NavIconName = "rates" | "banking" | "insurance" | "travel" | "about";

const props = defineProps<{
  name: NavIconName;
}>();

const icons: Record<NavIconName, string> = {
  rates: "lucide:arrow-left-right",
  banking: "lucide:landmark",
  insurance: "lucide:shield-check",
  travel: "lucide:globe",
  about: "lucide:info",
};

const colors: Record<NavIconName, string> = {
  rates: "text-primary",
  banking: "text-accent-blue",
  insurance: "text-accent-yellow",
  travel: "text-slide-blue",
  about: "text-muted",
};
</script>

<template>
  <Icon
    :name="icons[props.name]"
    :class="['size-4.5 shrink-0', colors[props.name]]"
    aria-hidden="true"
  />
</template>
