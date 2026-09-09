<script setup lang="ts">
/**
 * Every main page opens with this band, ported from the old application's
 * page-hero.blade.php: a full-width tint, its content in the site's column,
 * and a rule underneath where the page proper begins.
 *
 * One background for all of them - bg-primary/5 - rather than a tint per
 * section. A page's identity comes from its illustration and its content, not
 * from the shade behind them.
 *
 * No overflow-hidden: it clipped anything that opens downward out of the hero,
 * and the "?" popovers beside the rates CTAs lost most of their text to it.
 */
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

        <!--
          Whatever the page puts under the subtitle: CTAs, reassurance chips, a
          back link. Spaced once here so every hero's rhythm matches regardless
          of what fills it.
        -->
        <div v-if="slots.default" class="mt-7">
          <slot />
        </div>
      </div>

      <!--
        One box for every page's artwork, so the illustrations carry the same
        visual weight and sit on the same baseline.
      -->
      <div
        v-if="slots.illustration"
        class="hidden h-[230px] items-center justify-end lg:flex [&>*]:h-full [&>*]:w-full [&_img]:h-full [&_img]:w-full [&_img]:object-contain [&_img]:object-right"
      >
        <slot name="illustration" />
      </div>
    </div>

    <!--
      Progress for the multi-step flows. It sits inside the hero, on the tint,
      under a hairline - so "what this page is" and "where you are in it" read
      as one block rather than a white card floating between hero and form.
    -->
    <div v-if="slots.steps" class="site-container">
      <div class="border-t border-primary/15 py-6">
        <slot name="steps" />
      </div>
    </div>
  </section>
</template>
