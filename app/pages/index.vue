<script setup lang="ts">
import type { Currency } from '~/types/api'

const { t } = useI18n()
const localePath = useLocalePath()

const { data } = await useApiData<{ data: Currency[] }>('currencies', '/currencies')

useFindexSeo({
  title: 'Findex',
  description: t('rates.landing.meta', { code: 'USD', buy: '', sell: '' }),
  path: '/',
})
</script>

<template>
  <AppContainer class="py-12">
    <h1 class="text-4xl font-bold">Findex</h1>
    <p class="mt-3 text-lg text-muted">{{ t('rates.all_heading') }}</p>

    <ul class="mt-8 flex flex-wrap gap-3">
      <li v-for="currency in data?.data ?? []" :key="currency.code">
        <NuxtLink
          :to="localePath(`/rates/${currency.code.toLowerCase()}`)"
          class="inline-flex items-center gap-2 rounded-card border border-border-subtle bg-surface px-4 py-2 transition-colors hover:border-primary hover:text-primary"
        >
          <span class="font-semibold">{{ currency.code }}</span>
          <span class="text-sm text-muted">{{ currency.name }}</span>
        </NuxtLink>
      </li>
    </ul>
  </AppContainer>
</template>
