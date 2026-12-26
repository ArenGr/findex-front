<script setup lang="ts">
import { LOCALES } from "~/constants/locales";

const { locale } = useI18n();
const switchLocalePath = useSwitchLocalePath();

const menu = ref<HTMLElement | null>(null);
const isOpen = ref(false);

const currentLocale = computed(
  () => LOCALES.find((item) => item.code === locale.value) ?? LOCALES[0],
);

function toggleMenu() {
  isOpen.value = !isOpen.value;
}

function closeMenu() {
  isOpen.value = false;
}

useClickOutside(menu, closeMenu);

const route = useRoute();
watch(() => route.fullPath, closeMenu);
</script>

<template>
  <div ref="menu" class="relative hidden sm:block" @keydown.escape="closeMenu">
    <!-- Trigger -->
    <button
      type="button"
      class="flex cursor-pointer items-center gap-1.5 text-sm text-ink transition-colors hover:text-primary"
      :aria-expanded="isOpen"
      aria-haspopup="true"
      aria-controls="header-language-menu"
      :aria-label="`Language: ${currentLocale.native}`"
      @click="toggleMenu"
    >
      <CountryFlag :country="currentLocale.country" />

      <span class="uppercase">
        {{ currentLocale.code }}
      </span>

      <Icon
        name="lucide:chevron-down"
        class="size-3 transition-transform duration-200"
        :class="{ 'rotate-180': isOpen }"
        aria-hidden="true"
      />
    </button>

    <!-- Language options -->
    <div
      v-if="isOpen"
      id="header-language-menu"
      class="absolute top-full right-0 z-20 mt-3 w-44 overflow-hidden rounded-xl border border-placeholder bg-white py-1 shadow-lg"
    >
      <NuxtLink
        v-for="item in LOCALES"
        :key="item.code"
        :to="switchLocalePath(item.code)"
        class="flex items-center gap-3 px-4 py-3 text-sm transition-colors hover:bg-primary/5"
        :class="{
          'bg-primary/5 text-primary': item.code === locale,
          'text-ink': item.code !== locale,
        }"
        :aria-current="item.code === locale ? 'page' : undefined"
        @click="closeMenu"
      >
        <CountryFlag :country="item.country" />

        <span class="flex-1">
          {{ item.native }}
        </span>

        <Icon
          v-if="item.code === locale"
          name="lucide:check"
          class="size-3.5 text-primary"
          aria-hidden="true"
        />
      </NuxtLink>
    </div>
  </div>
</template>
