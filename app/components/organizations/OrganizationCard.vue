<script setup lang="ts">
import type { Locale, Organization } from '~/types/api'

defineProps<{ organization: Organization }>()

const { t, locale } = useI18n()
const localePath = useLocalePath()
</script>

<template>
  <AppCard>
    <div class="flex items-start justify-between gap-4">
      <div class="min-w-0">
        <h3 class="truncate text-lg font-semibold">
          <NuxtLink
            :to="localePath(`/organizations/${organization.slug}`)"
            class="text-ink hover:text-primary"
          >
            {{ organization.name }}
          </NuxtLink>
        </h3>
        <p class="mt-1 text-sm text-muted">{{ t(`organizations.types.${organization.type}`) }}</p>
      </div>

      <AppBadge v-if="organization.has_rates" tone="buy">
        {{ t('organizations.publishes_rates') }}
      </AppBadge>
    </div>

    <p
      v-if="organization.descriptions[locale as Locale]"
      class="mt-3 line-clamp-2 text-sm text-body-text"
    >
      {{ organization.descriptions[locale as Locale] }}
    </p>

    <div class="mt-4 flex items-center justify-between gap-3">
      <StarRating :rating="organization.rating ?? null" :count="organization.reviews_count" size="sm" />
      <CompareToggle :organization="organization" />
    </div>
  </AppCard>
</template>
