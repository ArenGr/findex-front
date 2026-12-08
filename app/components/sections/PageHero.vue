<script setup lang="ts">
/** The tinted band every main page opens with. No overflow-hidden: it clips popovers. */
defineProps<{ title: string, subtitle?: string | null }>()

const slots = useSlots()
</script>

<template>
  <section class="border-b border-placeholder bg-primary/5">
    <div
      class="site-container grid items-center gap-10 pt-16 lg:pt-20"
      :class="[
        slots.illustration ? 'lg:grid-cols-[minmax(0,1fr)_440px]' : 'lg:grid-cols-1',
        slots.steps ? 'pb-10 lg:pb-12' : 'pb-16 lg:pb-20',
      ]"
    >
      <div class="min-w-0">
        <div v-if="slots.eyebrow" class="mb-4">
          <slot name="eyebrow" />
        </div>

        <h1 class="font-heading text-3xl leading-tight font-bold break-words text-ink sm:text-4xl lg:text-5xl">
          {{ title }}
        </h1>

        <p
          v-if="subtitle"
          class="mt-4 max-w-2xl text-base leading-relaxed break-words text-muted lg:text-lg lg:leading-8"
        >
          {{ subtitle }}
        </p>

        <!-- CTAs, chips, a back link - spaced once so every hero matches. -->
        <div v-if="slots.default" class="mt-7">
          <slot />
        </div>
      </div>

      <!-- One box for every page's artwork, so they share a baseline. -->
      <div
        v-if="slots.illustration"
        class="hidden h-[230px] items-center justify-end lg:flex [&>*]:h-full [&>*]:w-full [&_img]:h-full [&_img]:w-full [&_img]:object-contain [&_img]:object-right"
      >
        <slot name="illustration" />
      </div>
    </div>

    <!-- Step progress, inside the hero so it reads as one block with it. -->
    <div v-if="slots.steps" class="site-container">
      <div class="border-t border-primary/15 py-6">
        <slot name="steps" />
      </div>
    </div>
  </section>
</template>
