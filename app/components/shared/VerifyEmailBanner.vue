<script setup lang="ts">
import { FindexApiError } from '~/composables/useApi'

/** Shown until the address is confirmed. Some actions depend on it. */
const { t } = useI18n()
const { user, isSignedIn, resendVerification } = useAuth()

const sent = ref(false)
const failure = ref('')
const busy = ref(false)

const show = computed(() => isSignedIn.value && user.value?.email_verified === false)

async function resend() {
  busy.value = true
  failure.value = ''

  try {
    await resendVerification()
    sent.value = true
  }
  catch (error) {
    failure.value = error instanceof FindexApiError ? error.message : t('errors.network')
  }
  finally {
    busy.value = false
  }
}
</script>

<template>
  <div v-if="show" class="border-b border-accent-yellow/40 bg-accent-yellow/10">
    <AppContainer class="flex flex-wrap items-center justify-between gap-3 py-3">
      <p class="text-sm text-ink">
        {{ sent ? t('auth.verify_email.link_sent') : failure || t('auth.verify_email.banner') }}
      </p>

      <button
        v-if="!sent"
        type="button"
        class="btn btn-ghost text-sm"
        :disabled="busy"
        @click="resend"
      >
        {{ t('auth.verify_email.resend_button') }}
      </button>
    </AppContainer>
  </div>
</template>
