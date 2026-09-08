<script setup lang="ts">
/**
 * The shortlist, pinned to the bottom of the page once there is something in
 * it.
 *
 * Renders nothing until the list has been read from the browser, so the server
 * and the first client paint agree - a bar that appears out of a hydration
 * mismatch shifts the page under whoever is reading it.
 */
const { items, ready, load, remove, clear, canCompare } = useCompare()
const { t } = useI18n()
const localePath = useLocalePath()

onMounted(load)

const compareHref = computed(
  () => localePath(`/compare?orgs=${items.value.map(item => item.slug).join(',')}`),
)
</script>

<template>
  <div
    v-if="ready && items.length > 0"
    class="fixed inset-x-0 bottom-0 z-30 border-t border-border-subtle bg-surface px-4 py-3 shadow-lg sm:px-6"
    role="region"
    :aria-label="t('organizations.compare_bar_label')"
  >
    <AppContainer class="flex flex-wrap items-center justify-between gap-3">
      <ul class="flex flex-wrap items-center gap-2">
        <li
          v-for="item in items"
          :key="item.slug"
          class="flex items-center gap-2 rounded-full bg-surface-container py-1 pl-3 pr-1 text-sm"
        >
          <span class="text-ink">{{ item.name }}</span>
          <button
            type="button"
            class="rounded-full px-1.5 text-subtle transition-colors hover:text-ink"
            :aria-label="t('organizations.compare_remove', { name: item.name })"
            @click="remove(item.slug)"
          >×</button>
        </li>
      </ul>

      <div class="flex shrink-0 items-center gap-4">
        <button type="button" class="text-xs text-muted hover:text-ink" @click="clear">
          {{ t('organizations.compare_clear') }}
        </button>

        <span v-if="!canCompare" class="text-xs text-subtle">
          {{ t('organizations.compare_need_more') }}
        </span>

        <AppButton v-else :as="'a'" size="sm" :href="compareHref">
          {{ t('organizations.compare_now', { count: items.length }) }}
        </AppButton>
      </div>
    </AppContainer>
  </div>
</template>
