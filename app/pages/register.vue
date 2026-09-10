<script setup lang="ts">
import { FindexApiError } from '~/composables/useApi'

const { t, locale } = useI18n()
const localePath = useLocalePath()
const { register } = useAuth()

const form = reactive({ name: '', email: '', password: '', password_confirmation: '' })
const errors = ref<Record<string, string[]>>({})
const failure = ref('')
const busy = ref(false)
const done = ref(false)

async function submit() {
  busy.value = true
  errors.value = {}
  failure.value = ''

  try {
    await register({ ...form, locale: locale.value })
    done.value = true
  }
  catch (error) {
    if (error instanceof FindexApiError && error.errors && Object.keys(error.errors).length > 0) {
      errors.value = error.errors
    }
    else {
      failure.value = error instanceof FindexApiError ? error.message : t('errors.network')
    }
  }
  finally {
    busy.value = false
  }
}

useFindexSeo({ title: t('auth.register_title'), description: t('auth.register_title'), path: '/register', noindex: true })
</script>

<template>
  <AppContainer class="py-16 pb-28">
    <AppCard class="mx-auto max-w-md">
      <template v-if="done">
        <h1 class="font-heading text-2xl font-bold text-ink">{{ t('auth.registered_heading') }}</h1>
        <p class="mt-3 text-base text-body-text">{{ t('auth.registered_body', { email: form.email }) }}</p>
        <AppButton class="mt-6" :as="'a'" :href="localePath('/')">Findex</AppButton>
      </template>

      <template v-else>
        <h1 class="font-heading text-2xl font-bold text-ink">{{ t('auth.register_title') }}</h1>

        <form class="mt-6 flex flex-col gap-4" novalidate @submit.prevent="submit">
          <p v-if="failure" class="rounded-card bg-accent-red/10 px-4 py-3 text-sm text-accent-red">{{ failure }}</p>

          <label class="flex flex-col gap-1">
            <span class="text-sm font-medium text-muted">{{ t('auth.name') }}</span>
            <input v-model="form.name" type="text" autocomplete="name" class="field">
            <span v-if="errors.name" class="text-sm text-accent-red">{{ errors.name[0] }}</span>
          </label>

          <label class="flex flex-col gap-1">
            <span class="text-sm font-medium text-muted">{{ t('auth.email') }}</span>
            <input v-model="form.email" type="email" autocomplete="email" class="field">
            <span v-if="errors.email" class="text-sm text-accent-red">{{ errors.email[0] }}</span>
          </label>

          <label class="flex flex-col gap-1">
            <span class="text-sm font-medium text-muted">{{ t('auth.password') }}</span>
            <input v-model="form.password" type="password" autocomplete="new-password" class="field">
            <span v-if="errors.password" class="text-sm text-accent-red">{{ errors.password[0] }}</span>
          </label>

          <label class="flex flex-col gap-1">
            <span class="text-sm font-medium text-muted">{{ t('auth.confirm_password') }}</span>
            <input v-model="form.password_confirmation" type="password" autocomplete="new-password" class="field">
          </label>

          <AppButton type="submit" :disabled="busy">{{ t('auth.register_button') }}</AppButton>
        </form>

        <p class="mt-6 text-sm text-muted">
          {{ t('auth.have_account') }}
          <NuxtLink :to="localePath('/login')" class="font-medium text-primary hover:underline">
            {{ t('auth.login_button') }}
          </NuxtLink>
        </p>
      </template>
    </AppCard>
  </AppContainer>
</template>
