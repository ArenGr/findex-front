<script setup lang="ts">
import { FindexApiError } from "~/composables/useApi";

const { t } = useI18n();
const localePath = useLocalePath();
const route = useRoute();
const { login } = useAuth();

const form = reactive({ email: "", password: "", remember: false });
const errors = ref<Record<string, string[]>>({});
const failure = ref("");
const busy = ref(false);

async function submit() {
  busy.value = true;
  errors.value = {};
  failure.value = "";

  try {
    await login({ ...form });
    await navigateTo(localePath(String(route.query.next ?? "/")));
  } catch (error) {
    if (
      error instanceof FindexApiError &&
      error.errors &&
      Object.keys(error.errors).length > 0
    ) {
      errors.value = error.errors;
    } else {
      failure.value =
        error instanceof FindexApiError ? error.message : t("errors.network");
    }
  } finally {
    busy.value = false;
  }
}

useFindexSeo({
  title: t("auth.login_title"),
  description: t("auth.login_title"),
  path: "/login",
  noindex: true,
});
</script>

<template>
  <AppContainer class="py-16 pb-28">
    <AppCard class="mx-auto max-w-md">
      <h1 class="font-heading text-2xl font-bold text-ink">
        {{ t("auth.login_title") }}
      </h1>

      <form class="mt-6 flex flex-col gap-4" novalidate @submit.prevent="submit">
        <p v-if="failure" class="rounded-card bg-accent-red/10 px-4 py-3 text-sm text-accent-red">
          {{ failure }}
        </p>

        <label class="flex flex-col gap-1">
          <span class="text-sm font-medium text-muted">{{
            t("auth.email")
            }}</span>
          <input v-model="form.email" type="email" autocomplete="email" class="field" />
          <span v-if="errors.email" class="text-sm text-accent-red">{{
            errors.email[0]
            }}</span>
        </label>

        <label class="flex flex-col gap-1">
          <span class="text-sm font-medium text-muted">{{
            t("auth.password")
            }}</span>
          <input v-model="form.password" type="password" autocomplete="current-password" class="field" />
          <span v-if="errors.password" class="text-sm text-accent-red">{{
            errors.password[0]
            }}</span>
        </label>

        <label class="flex items-center gap-2 text-sm text-body-text">
          <input v-model="form.remember" type="checkbox" class="size-4 accent-primary" />
          {{ t("auth.remember_me") }}
        </label>

        <AppButton type="submit" :disabled="busy">{{
          t("auth.login_button")
          }}</AppButton>
      </form>

      <p class="mt-6 text-sm text-muted">
        {{ t("auth.no_account") }}
        <NuxtLink :to="localePath('/register')" class="font-medium text-primary hover:underline">
          {{ t("auth.register_button") }}
        </NuxtLink>
      </p>
    </AppCard>
  </AppContainer>
</template>
