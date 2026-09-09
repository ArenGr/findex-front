<script setup lang="ts">
/**
 * The site footer, ported from the old application's site-footer.blade.php.
 *
 * The four columns are the only route to several pages: rate history, the
 * comparison tool and the company pages exist with nothing else linking to
 * them, so a visitor would otherwise never arrive.
 */
const { t } = useI18n()
const localePath = useLocalePath()
const year = new Date().getFullYear()

const columns = computed(() => [
  {
    title: t('footer.columns.rates.title'),
    links: [
      { label: t('footer.columns.rates.links.rates'), to: localePath('/rates') },
      { label: t('footer.columns.rates.links.history'), to: localePath('/rates/history') },
      { label: t('footer.columns.rates.links.compare'), to: localePath('/compare') },
    ],
  },
  {
    title: t('footer.columns.company.title'),
    links: [
      { label: t('footer.columns.company.links.about'), to: localePath('/about') },
      { label: t('footer.columns.company.links.team'), to: localePath('/team') },
      { label: t('footer.columns.company.links.careers'), to: localePath('/careers') },
      { label: t('footer.columns.company.links.news'), to: localePath('/news') },
    ],
  },
  {
    title: t('footer.columns.help.title'),
    links: [
      { label: t('footer.columns.help.links.help_center'), to: localePath('/help') },
      { label: t('footer.columns.help.links.faq'), to: localePath('/faq') },
      { label: t('footer.columns.help.links.contact'), to: localePath('/contact') },
    ],
  },
  {
    title: t('footer.columns.legal.title'),
    links: [
      { label: t('footer.columns.legal.links.terms'), to: localePath('/terms') },
      { label: t('footer.columns.legal.links.privacy'), to: localePath('/privacy') },
      { label: t('footer.columns.legal.links.cookies'), to: localePath('/cookies') },
    ],
  },
])

const socials = ['X', 'YouTube', 'Instagram', 'TikTok']
</script>

<template>
  <footer class="border-t border-placeholder">
    <div class="site-container py-16">
      <div class="grid grid-cols-2 gap-x-6 gap-y-10 sm:gap-12 lg:grid-cols-4">
        <div class="col-span-2 sm:col-span-1">
          <NuxtLink :to="localePath('/')" class="font-logo text-2xl text-primary">Findex</NuxtLink>

          <p class="mt-6 text-xs font-semibold tracking-wider text-subtle uppercase">
            {{ t('footer.download_app') }}
          </p>

          <a href="#" class="btn btn-secondary mt-3">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" class="h-5 w-5 fill-current">
              <path d="M16.365 1.43c0 1.14-.462 2.06-1.386 2.85-.924.79-1.877 1.24-2.86 1.16-.087-1.09.29-2.03 1.13-2.82.83-.79 1.87-1.19 3.116-1.19zM20.5 17.06c-.5 1.14-.94 1.98-1.63 2.98-.96 1.39-1.9 2.11-2.83 2.13-.72.02-1.19-.19-2.02-.5-.83-.31-1.47-.5-2.53-.5-1.1 0-1.75.19-2.55.5-.83.32-1.28.53-2 .52-.9-.02-1.83-.75-2.79-2.15-1.5-2.19-2.4-4.85-2.42-7.35-.02-1.99.62-3.63 1.9-4.9 1.02-1.02 2.28-1.55 3.68-1.57 1.02-.02 1.98.5 2.83.5.85 0 1.98-.63 3.34-.55.57.02 2.18.23 3.22 1.72-.08.06-1.92 1.13-1.9 3.36.02 2.68 2.35 3.57 2.38 3.58-.02.06-.36 1.24-1.21 2.43z" />
            </svg>
            {{ t('footer.app_store') }}
          </a>
        </div>

        <!--
          min-w-0 and break-words together: a grid track defaults to
          minmax(auto, 1fr), so a single unbreakable word - "Политика
          конфиденциальности" at 320px - widens its track and pushes the whole
          page sideways rather than wrapping.
        -->
        <div v-for="column in columns" :key="column.title" class="min-w-0">
          <p class="text-xs font-semibold tracking-wider break-words text-subtle uppercase">
            {{ column.title }}
          </p>
          <ul class="mt-4 space-y-3 text-sm text-body-text">
            <li v-for="link in column.links" :key="link.to" class="min-w-0">
              <NuxtLink :to="link.to" class="break-words hover:text-primary">{{ link.label }}</NuxtLink>
            </li>
          </ul>
        </div>
      </div>

      <div class="mt-16 border-t border-placeholder pt-8">
        <p class="max-w-3xl text-xs leading-relaxed text-subtle">{{ t('footer.disclaimer') }}</p>

        <div class="mt-6 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
          <p class="text-xs text-subtle">{{ t('footer.copyright', { year }) }}</p>

          <div class="flex items-center gap-4 text-subtle">
            <a
              v-for="social in socials"
              :key="social"
              href="#"
              :aria-label="social"
              class="hover:text-primary"
            >
              <span class="text-xs font-medium">{{ social }}</span>
            </a>
          </div>
        </div>
      </div>
    </div>
  </footer>
</template>
