<script setup lang="ts">
import type { Locale, OrganizationProfile, Organization, Review } from '~/types/api'
import { formatRate, relativeTime } from '~/utils/format'

const route = useRoute()
const { t, locale } = useI18n()
const localePath = useLocalePath()
const config = useRuntimeConfig()

const slug = computed(() => String(route.params.slug))

const { data, error } = await useApiData<{ data: OrganizationProfile, meta: { similar: Organization[] } }>(
  `organization-${slug.value}`,
  `/organizations/${slug.value}`,
)

if (error.value) {
  throw createError({
    statusCode: error.value.status === 404 ? 404 : 500,
    statusMessage: error.value.message,
    fatal: true,
  })
}

const organization = computed(() => data.value!.data)
const similar = computed(() => data.value!.meta.similar)

const description = computed(
  () => organization.value.descriptions[locale.value as Locale]
    ?? organization.value.descriptions.en
    ?? t('organizations.description_fallback', { name: organization.value.name }),
)

// Newly submitted reviews are prepended locally so the author sees their own
// words land, rather than a success message over an unchanged list.
const reviews = ref<Review[]>([...organization.value.reviews])
watch(organization, o => (reviews.value = [...o.reviews]))

function onSubmitted(review: Review) {
  reviews.value = [review, ...reviews.value]
}

// A review can say which counter it is about, so the form offers this
// organization's branches by name.
const branchOptions = computed(() =>
  organization.value.branches.map(branch => ({ id: branch.id, name: branch.name })),
)

useFindexSeo({
  title: t('organizations.profile_title', { name: organization.value.name }),
  description: description.value,
  path: `/organizations/${slug.value}`,
})

/**
 * Both the organization itself and the ratings it has collected. The old site
 * had neither, so a search result for a bank showed a page title and nothing
 * that identified it as a real business.
 */
useJsonLd({
  '@context': 'https://schema.org',
  '@type': organization.value.type === 'bank' ? 'BankOrCreditUnion' : 'LocalBusiness',
  name: organization.value.name,
  url: `${config.public.siteUrl}/${locale.value}/organizations/${slug.value}`,
  ...(organization.value.website ? { sameAs: organization.value.website } : {}),
  ...(organization.value.rating && organization.value.reviews_count
    ? {
        aggregateRating: {
          '@type': 'AggregateRating',
          ratingValue: organization.value.rating,
          reviewCount: organization.value.reviews_count,
          bestRating: 5,
          worstRating: 1,
        },
      }
    : {}),
  ...(organization.value.branches.length > 0
    ? {
        address: organization.value.branches.slice(0, 5).map(branch => ({
          '@type': 'PostalAddress',
          streetAddress: branch.address,
          addressLocality: branch.city,
          addressCountry: organization.value.country_code,
        })),
      }
    : {}),
})
</script>

<template>
  <AppContainer class="py-10">
    <nav aria-label="Breadcrumb" class="mb-6">
      <ol class="flex flex-wrap items-center gap-2 text-sm text-muted">
        <li><NuxtLink :to="localePath('/')" class="hover:text-primary">Findex</NuxtLink></li>
        <li aria-hidden="true">/</li>
        <li>
          <NuxtLink :to="localePath('/organizations')" class="hover:text-primary">
            {{ t('organizations.heading') }}
          </NuxtLink>
        </li>
        <li aria-hidden="true">/</li>
        <li class="text-ink">{{ organization.name }}</li>
      </ol>
    </nav>

    <header class="flex flex-wrap items-start justify-between gap-6">
      <div class="min-w-0">
        <h1 class="text-3xl font-bold">{{ organization.name }}</h1>
        <p class="mt-2 text-base text-muted">{{ t(`organizations.types.${organization.type}`) }}</p>
        <div class="mt-3">
          <StarRating :rating="organization.rating ?? null" :count="organization.reviews_count" />
        </div>
      </div>

      <div class="flex shrink-0 items-center gap-4">
        <CompareToggle :organization="organization" />

        <a
          v-if="organization.website"
          :href="organization.website"
          target="_blank"
          rel="noopener noreferrer nofollow"
          class="text-sm text-accent-blue hover:underline"
        >{{ t('organizations.visit_website') }}</a>
      </div>
    </header>

    <p v-if="description" class="mt-6 max-w-[70ch] text-base text-body-text">{{ description }}</p>

    <!-- Rates, grouped by transaction type: cash and card for the same
         currency are different products at different prices. -->
    <section v-if="organization.rates.groups.length > 0" class="mt-10">
      <div class="flex flex-wrap items-end justify-between gap-3">
        <h2 class="text-2xl font-bold">{{ t('organizations.rates_heading') }}</h2>
        <p v-if="organization.rates.updated_at" class="text-sm text-subtle">
          {{ t('rates.updated') }} {{ relativeTime(organization.rates.updated_at, locale) }}
        </p>
      </div>

      <div v-for="group in organization.rates.groups" :key="group.rate_type" class="mt-6">
        <h3 class="text-sm font-semibold uppercase tracking-wide text-muted">
          {{ t(`rates.rate_type.${group.rate_type}`) }}
        </h3>

        <div class="mt-2 overflow-x-auto rounded-card border border-border-subtle">
          <table class="w-full min-w-[30rem] border-collapse text-left">
            <thead>
              <tr class="border-b border-border-subtle bg-surface-container-low">
                <th scope="col" class="px-4 py-3 text-sm font-medium text-muted">
                  {{ t('rates.currency_label') }}
                </th>
                <th scope="col" class="px-4 py-3 text-right text-sm font-medium text-muted">
                  {{ t('rates.buy') }}
                </th>
                <th scope="col" class="px-4 py-3 text-right text-sm font-medium text-muted">
                  {{ t('rates.sell') }}
                </th>
              </tr>
            </thead>
            <tbody>
              <tr
                v-for="rate in group.rates"
                :key="rate.currency.code"
                class="border-b border-border-subtle last:border-0"
              >
                <th scope="row" class="px-4 py-3 text-base font-normal">
                  <NuxtLink
                    :to="localePath(`/rates/${rate.currency.code.toLowerCase()}`)"
                    class="text-ink hover:text-primary"
                  >{{ rate.currency.code }}</NuxtLink>
                  <span class="ml-2 text-sm text-subtle">{{ rate.currency.name }}</span>
                </th>
                <td class="tabular px-4 py-3 text-right text-base text-body-text">
                  {{ formatRate(rate.buy_rate) }}
                  <AppBadge v-if="rate.is_best_buy" tone="buy" class="ml-2">
                    {{ t('organizations.best_in_country') }}
                  </AppBadge>
                </td>
                <td class="tabular px-4 py-3 text-right text-base text-body-text">
                  {{ formatRate(rate.sell_rate) }}
                  <AppBadge v-if="rate.is_best_sell" tone="sell" class="ml-2">
                    {{ t('organizations.best_in_country') }}
                  </AppBadge>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </section>

    <section v-if="organization.branches.length > 0" class="mt-10">
      <h2 class="text-2xl font-bold">
        {{ t('organizations.branches_heading', { count: organization.branches.length }) }}
      </h2>

      <ul class="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        <li v-for="branch in organization.branches.slice(0, 12)" :key="branch.name">
          <AppCard>
            <h3 class="text-base font-semibold">{{ branch.name }}</h3>
            <p v-if="branch.address" class="mt-1 text-sm text-muted">{{ branch.address }}</p>
            <p v-if="branch.city" class="text-sm text-subtle">{{ branch.city }}</p>

            <!-- Three states: open, shut, and no hours on file. -->
            <p
              v-if="branch.is_open !== null"
              class="mt-2 text-sm"
              :class="branch.is_open ? 'text-primary' : 'text-muted'"
            >
              {{ branch.is_open ? t('rates.open_now') : t('rates.closed') }}
              <span v-if="branch.hours_today" class="text-subtle">
                · {{ branch.hours_today[0] }}–{{ branch.hours_today[1] }}
              </span>
            </p>

            <a
              v-if="branch.directions_url"
              :href="branch.directions_url"
              target="_blank"
              rel="noopener noreferrer"
              class="mt-2 inline-block text-sm text-accent-blue hover:underline"
            >{{ t('rates.directions') }}</a>
          </AppCard>
        </li>
      </ul>
    </section>

    <section class="mt-10">
      <h2 class="text-2xl font-bold">
        {{ t('organizations.reviews_heading', { count: organization.reviews_count ?? 0 }) }}
      </h2>

      <div class="mt-4 grid gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <div>
          <ul v-if="reviews.length > 0" class="flex flex-col gap-4">
            <li v-for="review in reviews" :key="review.id">
              <AppCard>
                <div class="flex items-baseline justify-between gap-3">
                  <p class="font-medium text-ink">{{ review.author }}</p>
                  <StarRating :rating="review.rating" size="sm" />
                </div>
                <p v-if="review.branch" class="mt-1 text-xs text-subtle">{{ review.branch }}</p>
                <p class="mt-2 text-base text-body-text">{{ review.comment }}</p>
                <p class="mt-2 text-xs text-subtle">{{ relativeTime(review.created_at, locale) }}</p>

                <div v-if="review.reply" class="mt-3 border-l-2 border-primary/30 pl-4">
                  <p class="text-xs font-medium text-muted">
                    {{ t('organizations.reply_from', { name: organization.name }) }}
                  </p>
                  <p class="mt-1 text-sm text-body-text">{{ review.reply.body }}</p>
                </div>
              </AppCard>
            </li>
          </ul>

          <p v-else class="text-base text-muted">{{ t('organizations.no_reviews_yet') }}</p>
        </div>

        <ReviewForm
          :organization-slug="slug"
          :branch-options="branchOptions"
          @submitted="onSubmitted"
        />
      </div>
    </section>

    <section v-if="similar.length > 0" class="mt-10">
      <h2 class="text-2xl font-bold">{{ t('organizations.similar_heading') }}</h2>
      <div class="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <OrganizationCard v-for="other in similar" :key="other.slug" :organization="other" />
      </div>
    </section>
  </AppContainer>
</template>
