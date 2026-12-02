<template>
  <div class="container">
    <p v-if="text" v-reveal class="description">{{ text }}</p>
    <component :is="headingTag" v-if="heading" ref="headingRef" class="heading">
      <span
        v-for="(word, index) in words"
        :key="index"
        class="word"
        :class="{ 'is-lit': index < litCount }"
        >{{ word }}</span
      >
    </component>
  </div>
</template>

<script lang="ts" setup>
import { computed, ref, watch } from "vue";
import { useScrollFrame } from "~/composables/useScrollFrame";
import { clamp } from "~/utils/motion";

const props = withDefaults(
  defineProps<{ text?: string; heading?: string; headingSize?: "large" | "medium" }>(),
  { text: "", heading: "", headingSize: "medium" }
);

const headingTag = computed(() => (props.headingSize === "large" ? "h2" : "h3"));
// Keep the space after each word so the heading wraps naturally.
const words = computed(() =>
  props.heading
    .split(" ")
    .map((word, index, all) => (index < all.length - 1 ? `${word} ` : word))
);

const headingRef = ref<HTMLElement | null>(null);
// All words lit by default (no JS, reduced motion); scrolling takes over.
const litCount = ref(words.value.length);
watch(words, (value) => {
  litCount.value = value.length;
});

useScrollFrame(() => {
  const heading = headingRef.value;
  if (!heading) return;

  // Words light up while the heading travels from 85 % of the viewport
  // height towards the top.
  const viewportHeight = window.innerHeight;
  const rect = heading.getBoundingClientRect();
  const progress = clamp(
    (viewportHeight * 0.85 - rect.top) / (rect.height + viewportHeight * 0.4)
  );
  litCount.value = Math.round(progress * words.value.length);
});
</script>

<style lang="scss" scoped>
.heading {
  margin-top: space(48);
  text-transform: uppercase;
}

.word {
  color: color(light-grey);
  transition: color 0.35s ease;

  &.is-lit {
    color: color(black);
  }
}

.description {
  color: color(black);
  // Keeps line breaks typed in Storyblok.
  white-space: pre-line;
}
</style>
