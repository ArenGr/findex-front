<script setup lang="ts">
/**
 * A rating as stars, with the number stated in text beside it.
 *
 * The stars are decorative - aria-hidden - and the accessible name is the
 * sentence next to them, because "four filled stars and one empty star" is not
 * how anyone would say it.
 */
const props = withDefaults(defineProps<{
  rating: number | null
  count?: number
  size?: 'sm' | 'md'
}>(), { size: 'md' })

const { t } = useI18n()

const filled = computed(() => Math.round(props.rating ?? 0))
</script>

<template>
  <span v-if="rating === null" class="text-sm text-subtle">{{ t('organizations.no_reviews') }}</span>

  <span v-else class="inline-flex items-center gap-1.5">
    <span aria-hidden="true" class="inline-flex" :class="size === 'sm' ? 'text-sm' : 'text-base'">
      <span
        v-for="star in 5"
        :key="star"
        :class="star <= filled ? 'text-accent-yellow' : 'text-placeholder'"
      >★</span>
    </span>

    <span class="tabular text-sm text-muted">
      {{ rating.toFixed(1) }}
      <template v-if="count !== undefined">({{ count }})</template>
    </span>

    <span class="sr-only">{{ t('organizations.rating_label', { rating: rating.toFixed(1), count: count ?? 0 }) }}</span>
  </span>
</template>
