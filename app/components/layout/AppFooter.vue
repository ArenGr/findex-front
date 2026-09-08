<script setup lang="ts">
const { t } = useI18n()
const localePath = useLocalePath()
const year = new Date().getFullYear()

const links = computed(() => [
  { to: localePath('/rates'), label: t('nav.rates') },
  { to: localePath('/organizations'), label: t('nav.organizations') },
  { to: localePath('/banks'), label: t('nav.banks') },
  { to: localePath('/articles'), label: t('nav.articles') },
])
</script>

<template>
  <footer class="mt-16 border-t border-border-subtle bg-surface-alt py-10">
    <AppContainer class="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
      <p class="text-sm text-muted">© {{ year }} Findex</p>
      <ul class="flex flex-wrap gap-x-6 gap-y-2">
        <li v-for="link in links" :key="link.to">
          <NuxtLink :to="link.to" class="text-sm text-muted transition-colors hover:text-primary">
            {{ link.label }}
          </NuxtLink>
        </li>
      </ul>
    </AppContainer>
  </footer>
</template>
