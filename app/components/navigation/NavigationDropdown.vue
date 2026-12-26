<script setup lang="ts">
import type { NavigationDropdownItem } from "~/types/navigation";

defineProps<{
  item: NavigationDropdownItem;
  open: boolean;
  isActive: (url: string) => boolean;
}>();

const emit = defineEmits<{
  "update:open": [value: boolean];
}>();

function updateOpen(value: boolean) {
  emit("update:open", value);
}
</script>

<template>
  <BaseDropdown
    :open="open"
    :content-id="`desktop-menu-${item.slug}`"
    @update:open="updateOpen"
  >
    <template #trigger="{ open, toggle }">
      <button
        type="button"
        class="flex items-center gap-1.5 whitespace-nowrap transition-colors hover:text-primary cursor-pointer"
        :class="isActive(item.url) && 'text-primary'"
        :aria-expanded="open"
        :aria-controls="`desktop-menu-${item.slug}`"
        @click="toggle"
      >
        <NavIcon v-if="item.icon" :name="item.icon" />

        {{ item.label }}

        <Icon
          name="lucide:chevron-down"
          class="size-3.5 transition-transform duration-200"
          :class="{ 'rotate-180': open }"
          aria-hidden="true"
        />
      </button>
    </template>

    <template #content="{ close }">
      <div
        class="rounded-2xl border border-placeholder bg-white p-5 shadow-lg ring-1 ring-placeholder/60"
        :class="item.groups.length > 1 ? 'w-[34rem]' : 'w-64'"
      >
        <div
          class="grid gap-x-8"
          :class="item.groups.length > 1 ? 'grid-cols-2' : 'grid-cols-1'"
        >
          <div
            v-for="(column, columnIndex) in item.groups"
            :key="columnIndex"
            class="space-y-5"
          >
            <div v-for="group in column" :key="group.slug">
              <p
                v-if="group.label"
                class="px-2 pb-1 text-[10px] font-semibold tracking-wider text-subtle uppercase"
              >
                {{ group.label }}
              </p>

              <NuxtLink
                v-for="link in group.items"
                :key="link.slug"
                :to="link.url"
                class="flex items-start justify-between gap-3 rounded-lg px-2 py-2 text-sm leading-snug text-body-text transition-colors hover:bg-primary/5 hover:text-primary"
                :class="isActive(link.url) && 'bg-primary/5 text-primary'"
                @click="close"
              >
                {{ link.label }}
              </NuxtLink>
            </div>
          </div>
        </div>
      </div>
    </template>
  </BaseDropdown>
</template>
