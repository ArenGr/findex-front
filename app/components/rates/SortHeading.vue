<script setup lang="ts">
import type { RateSort, SortDirection } from '~/types/api'

/**
 * A column heading that sorts.
 *
 * aria-sort is set on the cell rather than the button so a screen reader
 * announces the table's state, and the button carries the action.
 */
const props = defineProps<{
  column: RateSort
  active: boolean
  direction: SortDirection
  align?: 'left' | 'right'
}>()

defineEmits<{ sort: [RateSort] }>()

const { t } = useI18n()

const ariaSort = computed(() =>
  props.active ? (props.direction === 'asc' ? 'ascending' : 'descending') : 'none',
)
</script>

<template>
  <th
    scope="col"
    class="px-4 py-3 text-sm font-medium text-muted"
    :class="align === 'right' ? 'text-right' : 'text-left'"
    :aria-sort="ariaSort"
  >
    <button
      type="button"
      class="inline-flex items-center gap-1 transition-colors hover:text-ink"
      :class="active && 'font-semibold text-ink'"
      @click="$emit('sort', column)"
    >
      <slot />
      <span v-if="active" aria-hidden="true" class="text-xs">
        {{ direction === 'asc' ? '↑' : '↓' }}
      </span>
      <span class="sr-only">
        {{ active ? t(`rates.sorted_${direction}`) : t('rates.sort_by') }}
      </span>
    </button>
  </th>
</template>
