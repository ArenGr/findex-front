<script setup lang="ts">
/**
 * An article body.
 *
 * The body is plain text with paragraphs separated by blank lines, so this
 * splits and renders each as text. Deliberately not v-html: nothing in an
 * article has ever been markup, and rendering it as markup would turn the
 * writer dashboard into an injection surface for the sake of formatting
 * nobody has asked for.
 */
const props = defineProps<{ body: string }>();

const paragraphs = computed(() =>
  props.body
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean),
);
</script>

<template>
  <div class="flex flex-col gap-6 text-[17px] leading-loose text-body-text">
    <p v-for="(paragraph, index) in paragraphs" :key="index">{{ paragraph }}</p>
  </div>
</template>
