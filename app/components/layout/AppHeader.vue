<script setup lang="ts">
import type { BankCategory } from '~/types/api'

/**
  * Five nav entries, Banking the only dropdown. Everything else reaches its
  * pages from the footer. Account controls wait on accounts being migrated.
  */
const { locale, t } = useI18n()
const switchLocalePath = useSwitchLocalePath()
const localePath = useLocalePath()
const route = useRoute()

/** A disabled category 404s its own page, so it must not appear here. */
const { data: categories } = await useApiData<{ data: BankCategory[] }>(
  'bank-categories',
  '/banks/categories',
)

const enabled = computed(() => new Set((categories.value?.data ?? []).map(c => c.slug)))

/** Null when every product is off, so no heading outlives its contents. */
function group(headingKey: string, slugs: string[]) {
  const items = slugs
    .filter(slug => enabled.value.has(slug))
    .map(slug => ({ slug, label: t(`banks.category.${slug}.title`), to: localePath(`/banks/${slug}`) }))

  return items.length === 0 ? null : { heading: t(headingKey), items }
}

const bankingColumns = computed(() => [
  [group('nav.banking_groups.loans', ['mortgages', 'personal-loans', 'business-loans', 'student-loans'])],
  [group('nav.banking_groups.cards', ['credit-cards']), group('nav.banking_groups.saving', ['banking', 'investing'])],
].map(column => column.filter(section => section !== null)).filter(column => column.length > 0))

/** One entry owns a whole family of routes. */
function isActive(prefix: string) {
  const path = route.path.replace(/^\/[a-z]{2}(?=\/|$)/, '') || '/'

  return prefix === '/' ? path === '/' : path === prefix || path.startsWith(`${prefix}/`)
}

type NavItem = {
  label: string
  icon: 'rates' | 'banking' | 'insurance' | 'travel' | 'about'
  to?: string
  prefix: string
  columns?: { heading: string, items: { slug: string, label: string, to: string }[] }[][]
}

const navItems = computed<NavItem[]>(() => [
  { label: t('nav.rates'), icon: 'rates', to: localePath('/rates'), prefix: '/rates' },
  ...(bankingColumns.value.length > 0
    ? [{ label: t('nav.banks'), icon: 'banking' as const, prefix: '/banks', columns: bankingColumns.value }]
    : []),
  { label: t('nav.insurance'), icon: 'insurance', to: localePath('/insurance/auto'), prefix: '/insurance' },
  { label: t('nav.travel'), icon: 'travel', to: localePath('/tourism'), prefix: '/tourism' },
  { label: t('nav.about'), icon: 'about', to: localePath('/about'), prefix: '/about' },
])

/** The flag alone - a locale code is not recognisable as a language switcher. */
const LOCALES = [
  { code: 'hy', flag: '🇦🇲', native: 'Հայերեն' },
  { code: 'en', flag: '🇺🇸', native: 'English' },
  { code: 'ru', flag: '🇷🇺', native: 'Русский' },
]

const current = computed(() => LOCALES.find(l => l.code === locale.value) ?? LOCALES[0]!)

const bankingMenu = ref<HTMLElement | null>(null)
const languageMenu = ref<HTMLElement | null>(null)
const accountMenu = ref<HTMLElement | null>(null)
const bankingOpen = ref(false)
const languageOpen = ref(false)
const accountOpen = ref(false)

useClickOutside(bankingMenu, () => (bankingOpen.value = false))
useClickOutside(languageMenu, () => (languageOpen.value = false))
useClickOutside(accountMenu, () => (accountOpen.value = false))

const { user, isSignedIn, logout } = useAuth()

async function signOut() {
  await logout()
  await navigateTo(localePath('/'))
}
const mobileOpen = ref(false)
const mobileBankingOpen = ref(false)

// Nothing unmounts on a client-side route change, so close menus by hand.
watch(() => route.fullPath, () => {
  bankingOpen.value = false
  languageOpen.value = false
  accountOpen.value = false
  mobileOpen.value = false
})
</script>

<template>
  <header class="border-b border-placeholder">
    <div class="site-container flex flex-wrap items-center justify-between gap-x-6 gap-y-3 py-5">
      <NuxtLink :to="localePath('/')" class="flex items-center">
        <img src="/images/logo/logo.png" alt="Findex" class="h-8 w-auto" width="2172" height="724">
      </NuxtLink>

      <nav class="hidden flex-wrap items-center gap-x-5 gap-y-2 text-sm text-ink lg:flex">
        <template v-for="item in navItems" :key="item.label">
          <NuxtLink
            v-if="item.to"
            :to="item.to"
            class="flex items-center gap-1.5 whitespace-nowrap hover:text-primary"
            :class="isActive(item.prefix) && 'text-primary'"
          >
            <NavIcon :name="item.icon" />
            {{ item.label }}
          </NuxtLink>

          <div v-else ref="bankingMenu" class="relative">
            <button
              type="button"
              class="flex items-center gap-1.5 whitespace-nowrap hover:text-primary"
              :class="isActive(item.prefix) && 'text-primary'"
              :aria-expanded="bankingOpen"
              @click="bankingOpen = !bankingOpen"
            >
              <NavIcon :name="item.icon" />
              {{ item.label }}
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 12 8" class="h-2 w-3 fill-none stroke-current transition-transform" :class="bankingOpen && 'rotate-180'">
                <path d="M1 1.5 6 6.5 11 1.5" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" />
              </svg>
            </button>

            <!-- One panel of headed columns, not a nested flyout. -->
            <div
              v-show="bankingOpen"
              class="absolute top-full left-0 z-20 mt-3 rounded-2xl border border-placeholder bg-white p-5 shadow-lg ring-1 ring-placeholder/60"
              :class="(item.columns?.length ?? 0) > 1 ? 'w-[34rem]' : 'w-64'"
            >
              <div class="grid gap-x-8" :class="(item.columns?.length ?? 0) > 1 ? 'grid-cols-2' : 'grid-cols-1'">
                <div v-for="(column, index) in item.columns" :key="index" class="space-y-5">
                  <div v-for="section in column" :key="section.heading">
                    <p class="px-2 pb-1 text-[10px] font-semibold tracking-wider text-subtle uppercase">
                      {{ section.heading }}
                    </p>
                    <NuxtLink
                      v-for="link in section.items"
                      :key="link.slug"
                      :to="link.to"
                      class="flex items-start justify-between gap-3 rounded-lg px-2 py-2 text-sm leading-snug text-body-text transition hover:bg-primary/5 hover:text-primary"
                    >
                      {{ link.label }}
                    </NuxtLink>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </template>
      </nav>

      <div class="flex items-center gap-5">
        <div ref="languageMenu" class="relative hidden sm:block">
          <button
            type="button"
            class="flex items-center gap-1.5 text-sm text-ink hover:text-primary"
            :aria-expanded="languageOpen"
            aria-label="Language"
            @click="languageOpen = !languageOpen"
          >
            <span class="text-base leading-none">{{ current.flag }}</span>
            <span class="sr-only">{{ current.native }}</span>
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 12 8" class="h-2 w-3 fill-none stroke-current transition-transform" :class="languageOpen && 'rotate-180'">
              <path d="M1 1.5 6 6.5 11 1.5" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" />
            </svg>
          </button>

          <!-- Real links: these are the hreflang alternates. -->
          <div
            v-show="languageOpen"
            class="absolute top-full right-0 z-20 mt-3 w-14 rounded-md border border-placeholder bg-white py-2 shadow-lg"
          >
            <NuxtLink
              v-for="l in LOCALES"
              :key="l.code"
              :to="switchLocalePath(l.code)"
              class="flex items-center justify-center px-4 py-2 text-base hover:bg-primary/5"
              :class="l.code === locale && 'ring-1 ring-primary/30 ring-inset'"
            >
              {{ l.flag }}
              <span class="sr-only">{{ l.native }}</span>
            </NuxtLink>
          </div>
        </div>

        <div v-if="isSignedIn" ref="accountMenu" class="relative hidden sm:block">
          <button
            type="button"
            class="flex items-center gap-2 text-sm text-ink hover:text-primary"
            :aria-expanded="accountOpen"
            @click="accountOpen = !accountOpen"
          >
            <span class="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-bold text-white">
              {{ user?.initials }}
            </span>
            <span class="max-w-32 truncate">{{ user?.name }}</span>
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 12 8" class="h-2 w-3 fill-none stroke-current transition-transform" :class="accountOpen && 'rotate-180'">
              <path d="M1 1.5 6 6.5 11 1.5" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" />
            </svg>
          </button>

          <div
            v-show="accountOpen"
            class="absolute top-full right-0 z-20 mt-3 w-48 rounded-md border border-placeholder bg-white py-2 shadow-lg"
          >
            <button
              type="button"
              class="block w-full px-4 py-2 text-left text-sm text-body-text hover:bg-primary/5 hover:text-primary"
              @click="signOut"
            >
              {{ t('auth.sign_out') }}
            </button>
          </div>
        </div>

        <template v-else>
          <NuxtLink :to="localePath('/login')" class="hidden text-sm text-ink hover:text-primary sm:block">
            {{ t('auth.login_button') }}
          </NuxtLink>
          <NuxtLink :to="localePath('/register')" class="btn btn-secondary hidden sm:inline-flex">
            {{ t('auth.register_button') }}
          </NuxtLink>
        </template>

        <button
          type="button"
          class="text-ink lg:hidden"
          :aria-label="t('nav.menu')"
          :aria-expanded="mobileOpen"
          @click="mobileOpen = !mobileOpen"
        >
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" class="h-6 w-6 fill-none stroke-current">
            <path v-if="!mobileOpen" d="M4 6h16M4 12h16M4 18h16" stroke-width="1.6" stroke-linecap="round" />
            <path v-else d="M6 6l12 12M18 6 6 18" stroke-width="1.6" stroke-linecap="round" />
          </svg>
        </button>
      </div>
    </div>

    <!-- Full-screen: the menu is taller than many phone viewports, and the
         header is not sticky, so it carries its own close button. -->
    <div
      v-if="mobileOpen"
      role="dialog"
      aria-modal="true"
      class="fixed inset-0 z-50 overflow-y-auto bg-white lg:hidden"
      @keydown.escape="mobileOpen = false"
    >
      <div class="flex items-center justify-between border-b border-placeholder px-6 py-5">
        <NuxtLink :to="localePath('/')" class="shrink-0 font-logo text-2xl text-primary" @click="mobileOpen = false">
          Findex
        </NuxtLink>
        <button type="button" class="text-ink" :aria-label="t('nav.menu')" @click="mobileOpen = false">
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" class="h-6 w-6 fill-none stroke-current">
            <path d="M6 6l12 12M18 6 6 18" stroke-width="1.6" stroke-linecap="round" />
          </svg>
        </button>
      </div>

      <div class="px-6 py-4">
        <nav class="flex flex-col gap-1 text-sm text-ink">
          <NuxtLink :to="localePath('/')" class="rounded-md px-2 py-2 hover:bg-primary/5 hover:text-primary">
            {{ t('nav.home') }}
          </NuxtLink>

          <template v-for="item in navItems" :key="item.label">
            <NuxtLink
              v-if="item.to"
              :to="item.to"
              class="flex items-center gap-2 rounded-md px-2 py-2 hover:bg-primary/5 hover:text-primary"
              :class="isActive(item.prefix) && 'text-primary'"
            >
              <NavIcon :name="item.icon" />
              {{ item.label }}
            </NuxtLink>

            <div v-else>
              <button
                type="button"
                class="flex w-full items-center justify-between rounded-md px-2 py-2 hover:bg-primary/5 hover:text-primary"
                :class="isActive(item.prefix) && 'text-primary'"
                @click="mobileBankingOpen = !mobileBankingOpen"
              >
                <span class="flex items-center gap-2">
                  <NavIcon :name="item.icon" />
                  {{ item.label }}
                </span>
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 12 8" class="h-2 w-3 fill-none stroke-current transition-transform" :class="mobileBankingOpen && 'rotate-180'">
                  <path d="M1 1.5 6 6.5 11 1.5" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" />
                </svg>
              </button>

              <!-- Flat, not a nested accordion - the extra tap buys nothing. -->
              <div v-show="mobileBankingOpen" class="ml-4 flex flex-col gap-4 border-l border-placeholder pl-4">
                <template v-for="(column, index) in item.columns" :key="index">
                  <div v-for="section in column" :key="section.heading" class="flex flex-col gap-1">
                    <p class="px-3 text-[10px] font-semibold tracking-wider text-subtle uppercase">
                      {{ section.heading }}
                    </p>
                    <NuxtLink
                      v-for="link in section.items"
                      :key="link.slug"
                      :to="link.to"
                      class="flex items-start justify-between gap-3 rounded-lg px-3 py-2.5 leading-snug text-body-text hover:bg-primary/5 hover:text-primary"
                    >
                      {{ link.label }}
                    </NuxtLink>
                  </div>
                </template>
              </div>
            </div>
          </template>

          <div class="mt-3 flex flex-wrap items-center gap-4 border-t border-placeholder pt-4">
            <template v-if="isSignedIn">
              <span class="inline-flex items-center gap-2 text-ink">
                <span class="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-bold text-white">
                  {{ user?.initials }}
                </span>
                {{ user?.name }}
              </span>
              <button type="button" class="btn btn-secondary" @click="signOut">{{ t('auth.sign_out') }}</button>
            </template>
            <template v-else>
              <NuxtLink :to="localePath('/login')" class="text-ink hover:text-primary">{{ t('auth.login_button') }}</NuxtLink>
              <NuxtLink :to="localePath('/register')" class="btn btn-secondary">{{ t('auth.register_button') }}</NuxtLink>
            </template>
          </div>

          <div class="mt-3 flex items-center gap-2 border-t border-placeholder pt-4">
            <NuxtLink
              v-for="l in LOCALES"
              :key="l.code"
              :to="switchLocalePath(l.code)"
              class="flex h-9 w-9 items-center justify-center rounded-md text-lg"
              :class="l.code === locale && 'ring-1 ring-primary/30 ring-inset'"
            >
              {{ l.flag }}
              <span class="sr-only">{{ l.native }}</span>
            </NuxtLink>
          </div>
        </nav>
      </div>
    </div>
  </header>
</template>
