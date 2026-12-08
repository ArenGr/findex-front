<script setup lang="ts">
import type { NavigationItem } from "~/types/navigation";

defineProps<{
  items: NavigationItem[];
  isActive: (url: string) => boolean;
}>();

const emit = defineEmits<{
  close: [];
}>();

const openDropdown = ref<string | null>(null);

const route = useRoute();

function toggleDropdown(slug: string) {
  openDropdown.value = openDropdown.value === slug ? null : slug;
}

function closeMenu() {
  openDropdown.value = null;
  emit("close");
}

function handleEscape(event: KeyboardEvent) {
  if (event.key === "Escape") {
    closeMenu();
  }
}

watch(() => route.fullPath, closeMenu);

// Prevent background scrolling while the menu is open.
onMounted(() => {
  document.body.style.overflow = "hidden";
});

onBeforeUnmount(() => {
  document.body.style.overflow = "";
});
</script>

<template>
  <div
    class="fixed inset-0 z-50 bg-white lg:hidden"
    role="dialog"
    aria-modal="true"
    aria-label="Mobile navigation"
    @keydown="handleEscape"
  >
    <!-- Header -->
    <div
      class="flex h-16 shrink-0 items-center justify-between border-b border-placeholder px-5"
    >
      <slot name="logo" />

      <button
        type="button"
        class="flex size-10 items-center justify-center rounded-lg text-ink transition hover:bg-primary/5"
        aria-label="Close navigation"
        @click="closeMenu"
      >
        <Icon name="lucide:x" class="size-5" />
      </button>
    </div>

    <!-- Navigation -->
    <nav
      class="h-[calc(100dvh-4rem)] overflow-y-auto px-5 py-6"
      aria-label="Mobile navigation"
    >
      <div class="flex flex-col gap-2">
        <template v-for="item in items" :key="item.slug">
          <!-- Regular link -->
          <NuxtLink
            v-if="item.type === 'link'"
            :to="item.url"
            class="flex items-center gap-3 rounded-xl px-3 py-3 text-base font-medium text-ink transition-colors hover:bg-primary/5"
            :class="isActive(item.url) && 'bg-primary/5 text-primary'"
            :aria-current="isActive(item.url) ? 'page' : undefined"
            @click="closeMenu"
          >
            <NavIcon v-if="item.icon" :name="item.icon" />

            {{ item.label }}
          </NuxtLink>

          <!-- Dropdown -->
          <div v-else>
            <button
              type="button"
              class="flex w-full items-center justify-between gap-3 rounded-xl px-3 py-3 text-base font-medium text-ink transition-colors hover:bg-primary/5"
              :class="isActive(item.url) && 'bg-primary/5 text-primary'"
              :aria-expanded="openDropdown === item.slug"
              :aria-controls="`mobile-menu-${item.slug}`"
              @click="toggleDropdown(item.slug)"
            >
              <span class="flex items-center gap-3">
                <NavIcon v-if="item.icon" :name="item.icon" />

                {{ item.label }}
              </span>

              <Icon
                name="lucide:chevron-down"
                class="size-4 shrink-0 transition-transform duration-200"
                :class="{
                  'rotate-180': openDropdown === item.slug,
                }"
                aria-hidden="true"
              />
            </button>

            <!-- Dropdown groups -->
            <div
              v-if="openDropdown === item.slug"
              :id="`mobile-menu-${item.slug}`"
              class="ml-5 mt-1 border-l border-placeholder pl-4"
            >
              <div
                v-for="(column, columnIndex) in item.groups"
                :key="columnIndex"
                class="space-y-3 py-2"
              >
                <div v-for="group in column" :key="group.slug">
                  <p
                    v-if="group.label"
                    class="px-2 pb-1 text-xs font-semibold text-subtle"
                  >
                    {{ group.label }}
                  </p>

                  <NuxtLink
                    v-for="link in group.items"
                    :key="link.slug"
                    :to="link.url"
                    class="block rounded-lg px-2 py-2.5 text-sm text-body-text transition-colors hover:bg-primary/5 hover:text-primary"
                    :class="isActive(link.url) && 'bg-primary/5 text-primary'"
                    :aria-current="isActive(link.url) ? 'page' : undefined"
                    @click="closeMenu"
                  >
                    {{ link.label }}
                  </NuxtLink>
                </div>
              </div>
            </div>
          </div>
        </template>
      </div>
    </nav>
  </div>
</template>
