<script setup lang="ts">
/**
 * How long an office has left to answer.
 *
 * The whole mechanic is an office holding a rate against a market that moves,
 * so "expires at 14:32" is the wrong unit - what matters is how many minutes
 * are left, and it has to keep counting while the page is open.
 */
const props = defineProps<{ secondsLeft: number }>()

const { t } = useI18n()
const remaining = ref(props.secondsLeft)

let timer: ReturnType<typeof setInterval> | undefined

onMounted(() => {
  timer = setInterval(() => {
    remaining.value = Math.max(0, remaining.value - 1)
    if (remaining.value === 0 && timer) clearInterval(timer)
  }, 1000)
})

onUnmounted(() => timer && clearInterval(timer))

const label = computed(() => {
  if (remaining.value <= 0) return t('exchange.expired')

  const minutes = Math.floor(remaining.value / 60)
  const seconds = remaining.value % 60

  return `${minutes}:${String(seconds).padStart(2, '0')}`
})

// Under two minutes is the point at which somebody should hurry.
const urgent = computed(() => remaining.value > 0 && remaining.value < 120)
</script>

<template>
  <span
    class="tabular inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-sm font-medium"
    :class="remaining <= 0
      ? 'bg-surface-container text-muted'
      : urgent
        ? 'bg-accent-red/10 text-accent-red'
        : 'bg-primary/10 text-primary-dark'"
    role="timer"
    :aria-label="t('exchange.time_left')"
  >{{ label }}</span>
</template>
