<script setup lang="ts">

const props = defineProps<{
  open: boolean;
  contentId: string;
}>();

const emit = defineEmits<{
  "update:open": [value: boolean];
}>();

const dropdown = ref<HTMLElement | null>(null);

function toggle() {
  emit("update:open", !props.open);
}

function close() {
  emit("update:open", false);
}

function handleOutsideClick(event: MouseEvent) {
  if (dropdown.value && !dropdown.value.contains(event.target as Node)) {
    close();
  }
}

function handleKeydown(event: KeyboardEvent) {
  if (event.key === "Escape" && props.open) {
    close();
  }
}

onMounted(() => {
  document.addEventListener("click", handleOutsideClick);
  document.addEventListener("keydown", handleKeydown);
});

onBeforeUnmount(() => {
  document.removeEventListener("click", handleOutsideClick);
  document.removeEventListener("keydown", handleKeydown);
});
</script>

<template>
  <div ref="dropdown" class="relative">
    <slot name="trigger" :open="open" :toggle="toggle" />

    <div v-if="open" :id="contentId" class="absolute top-full left-0 z-20 mt-3">
      <slot name="content" :close="close" />
    </div>
  </div>
</template>
