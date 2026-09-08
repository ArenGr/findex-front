<script setup lang="ts">
import type { Review } from '~/types/api'
import { FindexApiError } from '~/composables/useApi'

/**
 * Leaving a review.
 *
 * Open to guests, so the name field is part of the form rather than something
 * an account supplies. Validation errors come back from the API keyed by field
 * and are painted next to the field they belong to - the API is the authority
 * on what is valid, and duplicating its rules here is how the two drift.
 */
const props = defineProps<{
  organizationSlug: string
  branchOptions: Array<{ id: number, name: string }>
}>()

const emit = defineEmits<{ submitted: [Review] }>()

const { t } = useI18n()
const api = useApi()

const form = reactive({
  rating: 5,
  comment: '',
  guest_name: '',
  branch_id: '' as string | number,
  // The honeypot. Never shown, never filled by a person; a bot filling every
  // input it can find trips it and the API rejects the submission.
  company: '',
})

const submitting = ref(false)
const errors = ref<Record<string, string>>({})
const succeeded = ref(false)

async function submit() {
  submitting.value = true
  errors.value = {}
  succeeded.value = false

  try {
    const response = await api.post<{ data: Review }>(
      `/organizations/${props.organizationSlug}/reviews`,
      {
        rating: form.rating,
        comment: form.comment,
        guest_name: form.guest_name || undefined,
        branch_id: form.branch_id === '' ? undefined : Number(form.branch_id),
        company: form.company || undefined,
      },
    )

    succeeded.value = true
    form.comment = ''
    form.guest_name = ''
    emit('submitted', response.data)
  }
  catch (error) {
    if (error instanceof FindexApiError && error.isValidation) {
      errors.value = Object.fromEntries(
        Object.entries(error.errors ?? {}).map(([field, messages]) => [field, messages[0]!]),
      )
    }
    else if (error instanceof FindexApiError) {
      errors.value = { _: error.message }
    }
    else {
      errors.value = { _: t('errors.network') }
    }
  }
  finally {
    submitting.value = false
  }
}
</script>

<template>
  <AppCard>
    <h3 class="text-lg font-semibold">{{ t('organizations.review_heading') }}</h3>

    <p v-if="succeeded" class="mt-3 rounded-card bg-primary/10 px-4 py-3 text-sm text-primary-dark">
      {{ t('organizations.review_thanks') }}
    </p>

    <form class="mt-4 flex flex-col gap-4" novalidate @submit.prevent="submit">
      <p v-if="errors._" class="rounded-card bg-accent-red/10 px-4 py-3 text-sm text-accent-red">
        {{ errors._ }}
      </p>

      <fieldset>
        <legend class="text-sm font-medium text-muted">{{ t('organizations.review_rating') }}</legend>
        <div class="mt-2 flex gap-1">
          <button
            v-for="star in 5"
            :key="star"
            type="button"
            class="text-2xl transition-colors"
            :class="star <= form.rating ? 'text-accent-yellow' : 'text-placeholder hover:text-accent-yellow/60'"
            :aria-label="t('organizations.review_star', { count: star })"
            :aria-pressed="star === form.rating"
            @click="form.rating = star"
          >★</button>
        </div>
        <p v-if="errors.rating" class="mt-1 text-sm text-accent-red">{{ errors.rating }}</p>
      </fieldset>

      <label class="flex flex-col gap-1">
        <span class="text-sm font-medium text-muted">{{ t('organizations.review_comment') }}</span>
        <textarea
          v-model="form.comment"
          rows="4"
          class="rounded-card border border-border-subtle bg-surface px-3 py-2 text-sm"
          :placeholder="t('organizations.review_comment_placeholder')"
          :aria-invalid="Boolean(errors.comment)"
        />
        <span v-if="errors.comment" class="text-sm text-accent-red">{{ errors.comment }}</span>
      </label>

      <label class="flex flex-col gap-1">
        <span class="text-sm font-medium text-muted">{{ t('organizations.review_name') }}</span>
        <input
          v-model="form.guest_name"
          type="text"
          class="rounded-card border border-border-subtle bg-surface px-3 py-2 text-sm"
          :aria-invalid="Boolean(errors.guest_name)"
        >
        <span v-if="errors.guest_name" class="text-sm text-accent-red">{{ errors.guest_name }}</span>
      </label>

      <label v-if="branchOptions.length > 0" class="flex flex-col gap-1">
        <span class="text-sm font-medium text-muted">{{ t('organizations.review_branch') }}</span>
        <select
          v-model="form.branch_id"
          class="rounded-card border border-border-subtle bg-surface px-3 py-2 text-sm"
        >
          <option value="">{{ t('organizations.review_branch_none') }}</option>
          <option v-for="branch in branchOptions" :key="branch.id" :value="branch.id">
            {{ branch.name }}
          </option>
        </select>
      </label>

      <!-- The honeypot. Hidden from people and from assistive technology;
           only something filling every field it can find will touch it. -->
      <div class="hidden" aria-hidden="true">
        <label>
          Company
          <input v-model="form.company" type="text" tabindex="-1" autocomplete="off">
        </label>
      </div>

      <div>
        <AppButton type="submit" :disabled="submitting">
          {{ submitting ? t('organizations.review_sending') : t('organizations.review_submit') }}
        </AppButton>
      </div>
    </form>
  </AppCard>
</template>
