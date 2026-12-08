<script setup lang="ts">
const { locale } = useI18n();
const switchLocalePath = useSwitchLocalePath();

const menu = ref<HTMLElement | null>(null);
const isOpen = ref(false);

const locales = [
  { code: "hy", flag: "🇦🇲", native: "Հայերեն" },
  { code: "en", flag: "🇺🇸", native: "English" },
  { code: "ru", flag: "🇷🇺", native: "Русский" },
] as const;

const currentLocale = computed(
  () => locales.find((item) => item.code === locale.value) ?? locales[0],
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
      class="flex items-center gap-1.5 text-sm text-ink transition-colors hover:text-primary"
      :aria-expanded="isOpen"
      aria-haspopup="true"
      aria-controls="header-language-menu"
      :aria-label="`Language: ${currentLocale.native}`"
      @click="toggleMenu"
    >
      <span class="text-base leading-none" aria-hidden="true">
        {{ currentLocale.flag }}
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
      class="absolute top-full right-0 z-20 mt-3 w-14 rounded-md border border-placeholder bg-white py-2 shadow-lg"
    >
      <NuxtLink
        v-for="item in locales"
        :key="item.code"
        :to="switchLocalePath(item.code)"
        class="flex items-center justify-center px-4 py-2 text-base transition-colors hover:bg-primary/5"
        :class="
          item.code === locale &&
          'bg-primary/5 ring-1 ring-primary/30 ring-inset'
        "
        :aria-label="item.native"
        :aria-current="item.code === locale ? 'page' : undefined"
        @click="closeMenu"
      >
        <span aria-hidden="true">{{ item.flag }}</span>
      </NuxtLink>
    </div>
  </div>
</template>
