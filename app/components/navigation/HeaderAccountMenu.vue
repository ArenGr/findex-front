<script setup lang="ts">
defineProps<{
  name: string;
  initials: string;
}>();

const emit = defineEmits<{
  signOut: [];
}>();

const menu = ref<HTMLElement | null>(null);
const isOpen = ref(false);

function toggleMenu() {
  isOpen.value = !isOpen.value;
}

function closeMenu() {
  isOpen.value = false;
}

function signOut() {
  closeMenu();
  emit("signOut");
}

useClickOutside(menu, closeMenu);

const route = useRoute();

watch(() => route.fullPath, closeMenu);
</script>

<template>
  <div ref="menu" class="relative hidden sm:block" @keydown.escape="closeMenu">
    <button
      type="button"
      class="flex items-center gap-2 text-sm text-ink transition-colors hover:text-primary"
      :aria-expanded="isOpen"
      aria-haspopup="true"
      aria-controls="header-account-menu"
      @click="toggleMenu"
    >
      <span
        class="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-bold text-white"
        aria-hidden="true"
      >
        {{ initials }}
      </span>

      <span class="max-w-32 truncate">
        {{ name }}
      </span>

      <Icon
        name="lucide:chevron-down"
        class="size-3 transition-transform duration-200"
        :class="{ 'rotate-180': isOpen }"
        aria-hidden="true"
      />
    </button>

    <div
      v-if="isOpen"
      id="header-account-menu"
      class="absolute top-full right-0 z-20 mt-3 w-48 rounded-md border border-placeholder bg-white py-2 shadow-lg"
    >
      <button
        type="button"
        class="block w-full px-4 py-2 text-left text-sm text-body-text transition-colors hover:bg-primary/5 hover:text-primary"
        @click="signOut"
      >
        {{ $t("auth.sign_out") }}
      </button>
    </div>
  </div>
</template>
