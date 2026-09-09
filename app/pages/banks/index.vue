<script setup lang="ts">
import type { BankCategory } from '~/types/api'

/**
 * The bank products hub.
 *
 * Which categories appear is a runtime decision the API owns - staff switch
 * one on when its page is ready - so this renders whatever comes back rather
 * than carrying its own list. A category the frontend knew about but the API
 * had switched off would be a link to a 404.
 */
const { t } = useI18n()
const localePath = useLocalePath()

const { data } = await useApiData<{ data: BankCategory[] }>('bank-categories', '/banks/categories')

useFindexSeo({
  title: t('banks.hub_title'),
  description: t('banks.hub_meta'),
  path: '/banks',
})
</script>

<template>
  <div>
    <PageHero :title="t('banks.hub_heading')" :subtitle="t('banks.hub_subtitle')" />

    <AppContainer class="pt-10 pb-16">
      <ul class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <li v-for="category in data?.data ?? []" :key="category.slug">
          <NuxtLink :to="localePath(`/banks/${category.slug}`)" class="block h-full">
            <AppCard class="h-full transition-colors hover:border-primary">
              <h2 class="text-lg font-semibold text-ink">{{ t(`banks.category.${category.slug}.title`) }}</h2>
              <p class="mt-2 text-sm text-muted">{{ t(`banks.category.${category.slug}.intro`) }}</p>

              <!-- Only mortgages has collected data behind it so far. Saying so
                   is better than letting someone open a page of examples
                   expecting real offers. -->
              <AppBadge v-if="!category.has_data" class="mt-3">{{ t('banks.sample_label') }}</AppBadge>
            </AppCard>
          </NuxtLink>
        </li>
      </ul>

      <p class="mt-10 text-center text-sm text-muted">
        <NuxtLink :to="localePath('/banks/all')" class="text-accent-blue hover:underline">
          {{ t('banks.browse_directory') }}
        </NuxtLink>
      </p>
    </AppContainer>
  </div>
</template>
