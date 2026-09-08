<script setup lang="ts">
const { locale, locales, t } = useI18n()
const switchLocalePath = useSwitchLocalePath()
const localePath = useLocalePath()

const nav = computed(() => [
  { to: localePath('/rates'), label: t('nav.rates') },
  { to: localePath('/organizations'), label: t('nav.organizations') },
  { to: localePath('/banks'), label: t('nav.banks') },
  { to: localePath('/tourism'), label: t('nav.travel') },
  { to: localePath('/exchange'), label: t('nav.exchange') },
  { to: localePath('/insurance/auto'), label: t('nav.insurance') },
  { to: localePath('/articles'), label: t('nav.articles') },
])

const available = computed(() =>
  locales.value.map((l) => (typeof l === 'string' ? { code: l, name: l } : l)),
)
</script>

<template>
  <header class="border-b border-border-subtle bg-surface">
    <AppContainer as="nav" class="flex h-16 items-center justify-between gap-6">
      <NuxtLink :to="localePath('/')" class="font-heading text-xl font-bold text-primary">
        Findex
      </NuxtLink>

      <ul class="hidden items-center gap-6 md:flex">
        <li v-for="item in nav" :key="item.to">
          <NuxtLink
            :to="item.to"
            class="text-sm text-body-text transition-colors hover:text-primary"
            active-class="text-primary font-medium"
          >
            {{ item.label }}
          </NuxtLink>
        </li>
      </ul>

      <!-- A real link per locale, not a JS-only switcher: these are the
           hreflang alternates, and a crawler should be able to follow them. -->
      <ul class="flex items-center gap-1">
        <li v-for="l in available" :key="l.code">
          <NuxtLink
            :to="switchLocalePath(l.code)"
            class="rounded px-2 py-1 text-xs uppercase transition-colors"
            :class="l.code === locale ? 'bg-surface-container font-semibold text-ink' : 'text-muted hover:text-ink'"
          >
            {{ l.code }}
          </NuxtLink>
        </li>
      </ul>
    </AppContainer>
  </header>
</template>
