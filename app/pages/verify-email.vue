<script setup lang="ts">
import { FindexApiError } from '~/composables/useApi'

/**
 * The page the confirmation link lands on. The token is in the query, so the
 * exchange has to happen here rather than on the API host.
 */
const { t } = useI18n()
const localePath = useLocalePath()
const route = useRoute()
const api = useApi()
const { fetchUser } = useAuth()

const token = String(route.query.token ?? '')

const { data, error } = await useAsyncData<{ data: unknown }, FindexApiError>(
  'verify-email',
  () => api.postWithSession('/auth/email/verify', { token }),
  { immediate: token !== '' },
)

// The account may be signed in already; its badge should stop saying unverified.
if (data.value) {
  await fetchUser()
}

useFindexSeo({ title: t('auth.verify_email.banner'), description: '', path: '/verify-email', noindex: true })
</script>

<template>
  <AppContainer class="py-16 pb-28">
    <AppCard class="mx-auto max-w-md text-center">
      <template v-if="data">
        <h1 class="font-heading text-xl font-semibold text-ink">
          {{ t('auth.verify_email.verified_confirmation') }}
        </h1>
        <AppButton class="mt-6" :as="'a'" :href="localePath('/')">Findex</AppButton>
      </template>

      <template v-else-if="error || !token">
        <h1 class="font-heading text-xl font-semibold text-ink">{{ t('auth.verify_failed') }}</h1>
        <p class="mt-3 text-sm text-muted">{{ error?.message }}</p>
        <AppButton class="mt-6" variant="secondary" :as="'a'" :href="localePath('/login')">
          {{ t('auth.login_button') }}
        </AppButton>
      </template>

      <p v-else class="text-base text-muted">{{ t('auth.verifying') }}</p>
    </AppCard>
  </AppContainer>
</template>
