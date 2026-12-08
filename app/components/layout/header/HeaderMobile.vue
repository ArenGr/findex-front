<script setup lang="ts">
const { navigationItems, isActive } = useHeaderNavigation();

const mobileOpen = ref(false);

function openMenu() {
  mobileOpen.value = true;
}

function closeMenu() {
  mobileOpen.value = false;
}
</script>

<template>
  <header class="lg:hidden">
    <div class="site-container flex items-center justify-between gap-4 py-5">
      <!-- Brand -->
      <AppLogo />

      <!-- Mobile menu button -->
      <button
        type="button"
        class="flex size-10 items-center justify-center rounded-lg text-ink transition-colors hover:bg-primary/5"
        aria-label="Open navigation"
        :aria-expanded="mobileOpen"
        aria-controls="mobile-navigation"
        @click="openMenu"
      >
        <Icon name="lucide:menu" class="size-6" />
      </button>
    </div>

    <!-- Mobile navigation -->
    <HeaderMobileNavigation
      v-if="mobileOpen"
      id="mobile-navigation"
      :items="navigationItems"
      :is-active="isActive"
      @close="closeMenu"
    >
      <template #logo>
        <AppLogo />
      </template>
    </HeaderMobileNavigation>
  </header>
</template>
