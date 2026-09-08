<script setup lang="ts">
import type { RateHistoryPoint } from '~/types/api'

/**
 * The market's daily buy and sell midpoints over a window.
 *
 * Inline SVG rather than a charting library: two series over a few dozen
 * points does not justify shipping one, and an SVG the server renders is a
 * chart a crawler and a printed page both get.
 *
 * The scale is padded so the lines never touch the frame, and every label on
 * it names a value the chart actually reaches.
 */
const props = defineProps<{ points: RateHistoryPoint[], currencyCode: string }>()

const { t, locale } = useI18n()

const W = 720
const H = 260
const PAD = { top: 16, right: 16, bottom: 28, left: 52 }

const values = computed(() =>
  props.points.flatMap(p => [Number(p.buy), Number(p.sell)]).filter(n => !Number.isNaN(n)),
)

const scale = computed(() => {
  if (values.value.length === 0) return null

  const min = Math.min(...values.value)
  const max = Math.max(...values.value)
  // A flat series would otherwise divide by zero; give it a band to sit in.
  const spread = max - min || Math.max(1, max * 0.01)
  const pad = spread * 0.15

  return { min: min - pad, max: max + pad }
})

const x = (index: number) => {
  const usable = W - PAD.left - PAD.right
  const steps = Math.max(1, props.points.length - 1)
  return PAD.left + (index / steps) * usable
}

const y = (value: number) => {
  if (!scale.value) return H / 2
  const usable = H - PAD.top - PAD.bottom
  const ratio = (value - scale.value.min) / (scale.value.max - scale.value.min)
  return PAD.top + (1 - ratio) * usable
}

const path = (key: 'buy' | 'sell') =>
  props.points
    .map((point, index) => `${index === 0 ? 'M' : 'L'} ${x(index).toFixed(1)} ${y(Number(point[key])).toFixed(1)}`)
    .join(' ')

/** Four ticks, each naming a value the chart reaches. */
const ticks = computed(() => {
  if (!scale.value) return []
  const { min, max } = scale.value

  return [0, 1, 2, 3].map((i) => {
    const value = min + ((max - min) * i) / 3
    return { value, y: y(value), label: value.toFixed(1) }
  })
})

const dateLabels = computed(() => {
  if (props.points.length === 0) return []
  const first = 0
  const last = props.points.length - 1
  const middle = Math.floor(last / 2)

  return [...new Set([first, middle, last])].map(index => ({
    index,
    x: x(index),
    label: new Date(props.points[index]!.date).toLocaleDateString(locale.value, {
      day: 'numeric', month: 'short',
    }),
  }))
})
</script>

<template>
  <figure v-if="points.length > 1" class="overflow-x-auto">
    <svg
      :viewBox="`0 0 ${W} ${H}`"
      class="h-auto w-full min-w-[32rem]"
      role="img"
      :aria-label="t('rates.history.chart_label', { code: currencyCode, count: points.length })"
    >
      <!-- Grid and scale. Labelled with real values, not round numbers the
           data never reaches. -->
      <g>
        <line
          v-for="tick in ticks" :key="`grid-${tick.value}`"
          :x1="PAD.left" :x2="W - PAD.right" :y1="tick.y" :y2="tick.y"
          stroke="currentColor" stroke-width="1" class="text-border-subtle"
        />
        <text
          v-for="tick in ticks" :key="`label-${tick.value}`"
          :x="PAD.left - 8" :y="tick.y + 4"
          text-anchor="end" font-size="11" fill="currentColor" class="text-subtle"
        >{{ tick.label }}</text>
      </g>

      <g>
        <text
          v-for="label in dateLabels" :key="label.index"
          :x="label.x" :y="H - 8"
          :text-anchor="label.index === 0 ? 'start' : label.index === points.length - 1 ? 'end' : 'middle'"
          font-size="11" fill="currentColor" class="text-subtle"
        >{{ label.label }}</text>
      </g>

      <!-- Buy in the primary green, sell in the rate red - the same pairing
           every other rate on this site uses. -->
      <path :d="path('buy')" fill="none" stroke="currentColor" stroke-width="2" class="text-primary" />
      <path :d="path('sell')" fill="none" stroke="currentColor" stroke-width="2" class="text-accent-red" />
    </svg>

    <figcaption class="mt-3 flex flex-wrap gap-4 text-sm">
      <span class="flex items-center gap-2">
        <span class="inline-block h-0.5 w-4 bg-primary" aria-hidden="true" />
        {{ t('rates.buy') }}
      </span>
      <span class="flex items-center gap-2">
        <span class="inline-block h-0.5 w-4 bg-accent-red" aria-hidden="true" />
        {{ t('rates.sell') }}
      </span>
    </figcaption>
  </figure>

  <!-- One point is a dot, not a chart. -->
  <p v-else class="text-base text-muted">{{ t('rates.history.not_enough') }}</p>
</template>
