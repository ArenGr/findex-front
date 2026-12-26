<script setup lang="ts">
import type { NavigationItem } from "~/types/navigation";

defineProps<{ items: NavigationItem[]; isRouteActive: (url: string) => boolean }>();

const route = useRoute();

const openDropdown = ref<string | null>(null);

function setDropdown(slug: string, open: boolean) {
  openDropdown.value = open ? slug : null;
}

function closeDropdown() {
  openDropdown.value = null;
}

watch(() => route.fullPath, closeDropdown);
</script>

<template>
  <nav
    class="hidden flex-wrap items-center gap-x-5 gap-y-2 text-sm text-ink lg:flex"
    aria-label="Main navigation"
  >
    <template v-for="item in items" :key="item.slug">
      <!-- Regular link -->
      <NuxtLink
        v-if="item.type === 'link'"
        :to="item.url"
        class="flex items-center gap-1.5 whitespace-nowrap transition-colors hover:text-primary"
        :class="{ 'text-primary': isRouteActive(item.url) }"
        :aria-current="isRouteActive(item.url) ? 'page' : undefined"
      >
        <NavIcon v-if="item.icon" :name="item.icon" />
        {{ item.label }}
      </NuxtLink>

      <!-- Dropdown -->
      <NavigationDropdown
        v-else
        :item="item"
        :open="openDropdown === item.slug"
        :is-active="isRouteActive"
        @update:open="setDropdown(item.slug, $event)"
      />
    </template>
  </nav>
</template>
