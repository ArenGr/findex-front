<script setup lang="ts">
/** The plate field, shaped like the plate: blue AM band, wide spacing. */
defineOptions({ inheritAttrs: false })

defineProps<{ modelValue: string, invalid?: boolean }>()
const emit = defineEmits<{ 'update:modelValue': [string] }>()
</script>

<template>
  <span
    class="flex items-stretch overflow-hidden rounded-xl border bg-white transition focus-within:border-primary focus-within:shadow-[0_0_0_3px_color-mix(in_oklab,var(--color-primary)_18%,transparent)]"
    :class="invalid ? 'border-accent-red' : 'border-border-muted'"
  >
    <span class="flex w-11 shrink-0 flex-col items-center justify-center gap-1 bg-accent-blue py-3" aria-hidden="true">
      <span class="flex h-2.5 w-4 flex-col overflow-hidden rounded-[2px]">
        <span class="flex-1 bg-[#d90012]" />
        <span class="flex-1 bg-[#0033a0]" />
        <span class="flex-1 bg-[#f2a800]" />
      </span>
      <span class="text-[0.625rem] leading-none font-semibold tracking-wide text-white">AM</span>
    </span>

    <input
      :value="modelValue"
      type="text"
      inputmode="text"
      autocapitalize="characters"
      autocomplete="off"
      spellcheck="false"
      maxlength="12"
      placeholder="35 SO 567"
      v-bind="$attrs"
      class="tabular w-full min-w-0 bg-transparent px-4 py-3 text-xl font-semibold tracking-[0.15em] text-ink uppercase outline-none placeholder:font-normal placeholder:text-subtle/70"
      @input="emit('update:modelValue', ($event.target as HTMLInputElement).value)"
    >
  </span>
</template>
