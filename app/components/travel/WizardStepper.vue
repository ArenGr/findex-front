<script setup lang="ts">
/**
 * Where the traveller is in the wizard.
 *
 * A step already passed is a button - going back to change an answer is a
 * normal thing to do. A step not reached yet is not, because the way forward
 * is answering the one in front of you.
 */
defineProps<{ step: number, furthest: number, total: number }>()
defineEmits<{ go: [number] }>()

const { t } = useI18n()
</script>

<template>
  <ol class="flex items-center gap-2" :aria-label="t('travel.steps_label')">
    <li v-for="n in total" :key="n" class="flex flex-1 items-center gap-2">
      <button
        type="button"
        class="flex size-8 shrink-0 items-center justify-center rounded-full text-sm font-semibold transition-colors"
        :class="n === step
          ? 'bg-primary text-white'
          : n < step
            ? 'bg-primary/15 text-primary-dark'
            : 'bg-surface-container text-subtle'"
        :disabled="n > furthest"
        :aria-current="n === step ? 'step' : undefined"
        :aria-label="t('travel.step_n', { n, total })"
        @click="n <= furthest && $emit('go', n)"
      >{{ n < step ? '✓' : n }}</button>

      <span
        class="hidden text-sm sm:block"
        :class="n === step ? 'font-medium text-ink' : 'text-muted'"
      >{{ t(`travel.step_title_${n}`) }}</span>

      <span v-if="n < total" class="h-px flex-1 bg-border-subtle" aria-hidden="true" />
    </li>
  </ol>
</template>
