<script setup lang="ts">
import type { Organization } from '~/types/api'

/**
 * The home page's "top rated" list, ported from the old application's
 * top-rated-organizations blade component.
 *
 * A ranked list rather than a card grid: the rank badge - gold for first, the
 * same convention the rate board uses - is what carries the "top rated"
 * meaning, and a row layout reads that ranking at a glance without needing a
 * separate mobile treatment.
 */
defineProps<{ organizations: Organization[] }>()

const { t } = useI18n()
const localePath = useLocalePath()

const initials = (name: string) => name.slice(0, 2).toUpperCase()
</script>

<template>
  <section v-if="organizations.length > 0" class="site-container py-16">
    <h2 class="font-heading text-2xl font-bold text-ink lg:text-3xl">{{ t('organizations.top_rated_heading') }}</h2>
    <p class="mt-2 max-w-2xl text-sm text-muted">{{ t('organizations.top_rated_subtitle') }}</p>

    <div class="mt-10 divide-y divide-placeholder overflow-hidden rounded-2xl border border-placeholder bg-white shadow-sm">
      <NuxtLink
        v-for="(organization, index) in organizations"
        :key="organization.slug"
        :to="localePath(`/organizations/${organization.slug}`)"
        class="group flex items-center gap-4 px-5 py-4 transition duration-300 hover:bg-placeholder/10 sm:px-6 sm:py-5"
      >
        <span
          class="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm font-bold"
          :class="index === 0 ? 'bg-accent-yellow text-ink' : 'bg-placeholder/60 text-muted'"
        >{{ index + 1 }}</span>

        <img
          v-if="organization.logo_url"
          :src="organization.logo_url"
          alt=""
          class="h-11 w-11 shrink-0 rounded-full object-contain"
        >
        <div
          v-else
          class="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-primary font-heading text-sm font-bold text-white"
        >{{ initials(organization.name) }}</div>

        <div class="min-w-0 flex-1">
          <p class="truncate font-semibold text-ink">{{ organization.name }}</p>
          <div class="mt-0.5">
            <StarRating :rating="organization.rating ?? null" :count="organization.reviews_count" size="sm" />
          </div>
        </div>

        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" class="h-4 w-4 shrink-0 fill-none stroke-current text-muted transition duration-300 group-hover:translate-x-1 group-hover:text-primary">
          <path d="M9 6l6 6-6 6" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
        </svg>
      </NuxtLink>
    </div>

    <div class="mt-10 text-center">
      <AppButton :as="'a'" :href="localePath('/organizations')">
        {{ t('organizations.view_all') }}
      </AppButton>
    </div>
  </section>
</template>
