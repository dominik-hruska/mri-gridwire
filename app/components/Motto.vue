<template>
  <div class="container">
    <p v-reveal class="description">
      As said, we are looking to build a portal that will integrate and connect
      all existing motorsport and car happenings and will unite and consolidate
      a lot of dispersed information into one place that people typically have
      a hard time finding - we love cars, motorsport and driving and honestly,
      all those things can seem a little distant or inaccessible or even
      exclusive. We would like to make them inclusive, easy to access and easy
      to find. From online overview of what's happening across Europe, to a
      beautiful garage where you can join us for a coffee or peek at some cars
      you'd like or aspire to buy, with an invite to a fun event, or some
      informative content as last but not least, that's what we are aiming to
      achieve with Gridwire.
    </p>
    <h3 ref="headingRef" class="heading">
      <span
        v-for="(word, index) in words"
        :key="index"
        class="word"
        :class="{ 'is-lit': index < litCount }"
        >{{ word }}</span
      >
    </h3>
  </div>
</template>

<script lang="ts" setup>
import { ref } from "vue";
import { useScrollFrame } from "~/composables/useScrollFrame";
import { clamp } from "~/utils/motion";

const heading =
  "While we work on that, let us entertain you with some nice cars in the mean time";
// Keep the space after each word so the heading wraps naturally.
const words = heading
  .split(" ")
  .map((word, index, all) => (index < all.length - 1 ? `${word} ` : word));

const headingRef = ref<HTMLElement | null>(null);
// All words lit by default (no JS, reduced motion); scrolling takes over.
const litCount = ref(words.length);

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
  litCount.value = Math.round(progress * words.length);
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
}
</style>
