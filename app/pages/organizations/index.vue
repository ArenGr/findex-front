<script setup lang="ts">
import type { OrganizationDirectory } from '~/types/api'

/**
 * The public directory.
 *
 * Filters live in the URL for the same reasons as the rate board: a filtered
 * directory is a link someone can send, and the server renders exactly what
 * was asked for.
 */
const route = useRoute()
const router = useRouter()
const { t } = useI18n()

const query = computed(() => {
  const value = (key: string) => {
    const raw = route.query[key]
    return raw === undefined || raw === '' ? undefined : String(raw)
  }

  return { type: value('type'), q: value('q'), page: value('page') ?? '1' }
})

const { data, error } = await useApiData<OrganizationDirectory>(
  'organizations',
  '/organizations',
  () => query.value,
)

if (error.value) {
  throw createError({
    statusCode: error.value.status === 404 ? 404 : 500,
    statusMessage: error.value.message,
    fatal: true,
  })
}

const meta = computed(() => data.value!.meta)
const pagination = computed(() => data.value!.pagination)

function apply(changes: Record<string, string | undefined>) {
  const next: Record<string, string> = { ...(route.query as Record<string, string>) }

  for (const [key, value] of Object.entries(changes)) {
    if (value === undefined || value === '') delete next[key]
    else next[key] = value
  }

  // Any filter change returns to page one - staying on page three of a
  // directory that now has one page shows nothing and reads as broken.
  if (!('page' in changes)) delete next.page

  router.push({ path: route.path, query: next })
}

useFindexSeo({
  title: t('organizations.heading'),
  description: t('organizations.meta', { count: pagination.value.total }),
  path: '/organizations',
})
</script>

<template>
  <AppContainer class="py-10">
    <header>
      <h1 class="text-3xl font-bold">{{ t('organizations.heading') }}</h1>
      <!-- The unfiltered sentence claims to describe everything Findex
           tracks, so it cannot carry a filtered count. -->
      <p class="mt-2 max-w-[65ch] text-base text-muted">
        {{ meta.type || meta.query
          ? t('organizations.subheading_filtered', { count: pagination.total })
          : t('organizations.subheading', { count: pagination.total }) }}
      </p>
    </header>

    <div class="mt-8 flex flex-wrap items-end gap-3">
      <label class="flex flex-col gap-1">
        <span class="text-xs font-medium text-muted">{{ t('organizations.type_label') }}</span>
        <select
          class="rounded-card border border-border-subtle bg-surface px-3 py-2 text-sm"
          :value="query.type ?? ''"
          @change="apply({ type: ($event.target as HTMLSelectElement).value })"
        >
          <option value="">{{ t('organizations.type_all') }}</option>
          <option v-for="type in meta.available_types" :key="type" :value="type">
            {{ t(`organizations.types.${type}`) }}
          </option>
        </select>
      </label>

      <label class="flex flex-col gap-1">
        <span class="text-xs font-medium text-muted">{{ t('organizations.search_label') }}</span>
        <input
          type="search"
          class="rounded-card border border-border-subtle bg-surface px-3 py-2 text-sm"
          :placeholder="t('organizations.search_placeholder')"
          :value="query.q ?? ''"
          @input="apply({ q: ($event.target as HTMLInputElement).value })"
        >
      </label>
    </div>

    <div v-if="data!.data.length > 0" class="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      <OrganizationCard
        v-for="organization in data!.data"
        :key="organization.slug"
        :organization="organization"
      />
    </div>

    <AppCard v-else class="mt-8 text-center">
      <p class="text-base text-muted">{{ t('organizations.empty') }}</p>
      <AppButton class="mt-4" variant="secondary" size="sm" @click="apply({ type: undefined, q: undefined })">
        {{ t('organizations.reset') }}
      </AppButton>
    </AppCard>

    <nav
      v-if="pagination.last_page > 1"
      class="mt-8 flex items-center justify-between"
      :aria-label="t('organizations.pagination_label')"
    >
      <AppButton
        variant="secondary" size="sm" :disabled="pagination.page <= 1"
        @click="apply({ page: String(pagination.page - 1) })"
      >{{ t('rates.pagination_previous') }}</AppButton>

      <span class="text-sm text-muted">
        {{ t('rates.pagination_position', { page: pagination.page, of: pagination.last_page }) }}
      </span>

      <AppButton
        variant="secondary" size="sm" :disabled="pagination.page >= pagination.last_page"
        @click="apply({ page: String(pagination.page + 1) })"
      >{{ t('rates.pagination_next') }}</AppButton>
    </nav>
  </AppContainer>
</template>
