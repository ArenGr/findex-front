<script setup lang="ts">
import type { OrganizationRef } from '~/types/api'

const props = defineProps<{ organization: OrganizationRef }>()

const { has, toggle, atLimit, ready, load } = useCompare()
const { t } = useI18n()

onMounted(load)

const selected = computed(() => has(props.organization.slug))
// Full, and this one is not in it - pressing would do nothing, so say why.
const blocked = computed(() => atLimit.value && !selected.value)
</script>

<template>
  <button
    type="button"
    class="text-xs font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-50"
    :class="selected ? 'text-primary' : 'text-muted hover:text-ink'"
    :disabled="blocked"
    :aria-pressed="selected"
    :title="blocked ? t('organizations.compare_full') : undefined"
    @click="toggle(organization)"
  >
    {{ selected ? t('organizations.compare_remove_short') : t('organizations.compare_add') }}
  </button>
</template>
