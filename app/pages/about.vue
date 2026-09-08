<script setup lang="ts">
const { t } = useI18n()
const localePath = useLocalePath()
const messages = useMessages()

/*
 * Read from the copy itself rather than from a list held here, so adding a
 * value or a step to the translation files is enough to put it on the page.
 */
const pillars = messages.values('about.hero.pillars')
const values = messages.group('about.values', ['title'])
const steps = messages.group('about.how_it_works.steps')

useFindexSeo({
  title: t('page_meta.about_title'),
  description: t('page_meta.about_description'),
  path: '/about',
})
</script>

<template>
  <ProsePage :heading="t('about.hero.title')" :intro="t('about.hero.subtitle')">
    <ul class="flex flex-wrap gap-2">
      <li v-for="pillar in pillars" :key="pillar">
        <AppBadge>{{ pillar }}</AppBadge>
      </li>
    </ul>

    <section class="mt-12">
      <h2 class="font-heading text-xl font-semibold">{{ t('about.mission.title') }}</h2>
      <p class="mt-3 whitespace-pre-line leading-relaxed text-body-text">{{ t('about.mission.body') }}</p>
    </section>

    <section class="mt-12">
      <h2 class="font-heading text-xl font-semibold">{{ t('about.values.title') }}</h2>
      <dl class="mt-5 flex flex-col gap-6">
        <div v-for="value in values" :key="value.title">
          <dt class="font-medium text-ink">{{ value.title }}</dt>
          <dd class="mt-1 leading-relaxed text-body-text">{{ value.body }}</dd>
        </div>
      </dl>
    </section>

    <section class="mt-12">
      <h2 class="font-heading text-xl font-semibold">{{ t('about.how_it_works.title') }}</h2>
      <ol class="mt-5 flex flex-col gap-5">
        <li v-for="step in steps" :key="step.key" class="flex gap-3">
          <span
            class="flex size-7 shrink-0 items-center justify-center rounded-full bg-primary/10 text-sm font-semibold text-primary-dark"
            aria-hidden="true"
          >{{ step.key }}</span>
          <div>
            <h3 class="font-medium text-ink">{{ step.title }}</h3>
            <p class="mt-1 leading-relaxed text-body-text">{{ step.body }}</p>
          </div>
        </li>
      </ol>
    </section>

    <!-- The old page offered account creation here. Accounts have not been
         migrated, so this points at the comparison the copy is about. -->
    <AppCard class="mt-12">
      <h2 class="font-heading text-lg font-semibold">{{ t('about.cta.title') }}</h2>
      <p class="mt-2 text-body-text">{{ t('about.cta.subtitle_authenticated') }}</p>
      <AppButton class="mt-4" :as="'a'" :href="localePath('/rates')">
        {{ t('about.cta.button_authenticated') }}
      </AppButton>
    </AppCard>
  </ProsePage>
</template>
