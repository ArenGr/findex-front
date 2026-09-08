<script setup lang="ts">
import type { OrganizationDirectory, OrganizationType } from '~/types/api'

/**
 * A dedicated landing page for one type of organization.
 *
 * Deliberately separate from the directory's ?type= filter, which is the same
 * page with a query string on it. These have their own URL, heading and meta
 * description so they can rank for "banks in armenia" rather than competing
 * with the unfiltered directory for the same content.
 */
const props = defineProps<{
  type: OrganizationType
  path: string
  heading: string
  subtitle: string
  metaTitle: string
  metaDescription: string
  statLabel: string
  ctaLabel?: string
  ctaPath?: string
}>()

const route = useRoute()
const router = useRouter()
const { t } = useI18n()

const search = computed(() => {
  const raw = route.query.q
  return raw === undefined || raw === '' ? undefined : String(raw)
})

const { data } = await useApiData<OrganizationDirectory>(
  `category-${props.type}`,
  '/organizations',
  () => ({ type: props.type, q: search.value, page: route.query.page }),
)

const pagination = computed(() => data.value!.pagination)

function setSearch(value: string) {
  const next = { ...(route.query as Record<string, string>) }
  if (value === '') delete next.q
  else next.q = value
  delete next.page

  router.push({ path: route.path, query: next })
}

useFindexSeo({
  title: props.metaTitle,
  description: props.metaDescription,
  path: props.path,
})
</script>

<template>
  <AppContainer class="py-16 pb-28">
    <div class="mx-auto max-w-2xl text-center">
      <h1 class="font-heading text-2xl font-bold lg:text-3xl">{{ heading }}</h1>
      <p class="mt-3 text-base leading-relaxed text-muted">{{ subtitle }}</p>
    </div>

    <div class="mt-8 flex justify-center">
      <div class="rounded-card border border-primary/20 bg-surface px-6 py-4 text-center">
        <p class="font-heading text-2xl font-bold text-primary">{{ pagination.total }}</p>
        <p class="mt-1 text-xs font-medium text-muted">{{ statLabel }}</p>
      </div>
    </div>

    <div v-if="ctaLabel && ctaPath" class="mt-8 text-center">
      <AppButton :as="'a'" :href="ctaPath">{{ ctaLabel }}</AppButton>
    </div>

    <div class="mx-auto mt-10 max-w-md">
      <label class="flex flex-col gap-1">
        <span class="sr-only">{{ t('organizations.search_label') }}</span>
        <input
          type="search"
          class="w-full rounded-card border border-border-subtle bg-surface px-3 py-2.5 text-sm"
          :placeholder="t('organizations.search_placeholder')"
          :value="search ?? ''"
          @input="setSearch(($event.target as HTMLInputElement).value)"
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
    </AppCard>
  </AppContainer>
</template>
