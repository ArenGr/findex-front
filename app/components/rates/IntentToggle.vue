<script setup lang="ts">
import type { RateIntent } from '~/types/api'

/**
 * "I have USD, I want AMD" versus the other way round.
 *
 * The old site asked people to reason about which of two institution-side
 * columns to sort by and which direction was good. Nobody thinks that way, so
 * the question asked is the visitor's own and the mapping to a column is the
 * API's. This control only names the two directions.
 */
defineProps<{ modelValue: RateIntent, currencyCode: string }>()
defineEmits<{ 'update:modelValue': [RateIntent] }>()

const { t } = useI18n()
</script>

<template>
  <div
    class="inline-flex rounded-card border border-border-subtle bg-surface p-1"
    role="group"
    :aria-label="t('rates.intent_label')"
  >
    <button
      v-for="option in (['sell', 'buy'] as RateIntent[])"
      :key="option"
      type="button"
      class="rounded-[0.5rem] px-4 py-1.5 text-sm transition-colors"
      :class="option === modelValue
        ? 'bg-primary text-white'
        : 'text-muted hover:text-ink'"
      :aria-pressed="option === modelValue"
      @click="$emit('update:modelValue', option)"
    >
      {{ t(`rates.intent_${option}`, { code: currencyCode }) }}
    </button>
  </div>
</template>
