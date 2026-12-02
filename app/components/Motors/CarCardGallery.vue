<template>
  <div class="gallery" @pointerenter.once="loadAhead" @focusin.once="loadAhead">
    <!-- tabindex: browsers make scroll containers a tab stop; the arrows are the keyboard way. -->
    <div ref="track" class="gallery__track" tabindex="-1" @scroll.passive="syncActive">
      <NuxtLink
        v-for="(slide, index) in slides"
        :key="index"
        :to="to"
        class="gallery__slide"
        tabindex="-1"
        draggable="false">
        <img
          v-if="index <= loaded"
          :loading="index === 0 && !eager ? 'lazy' : 'eager'"
          :sizes="slide.srcset ? sizes : undefined"
          :srcset="slide.srcset"
          :src="slide.src"
          :width="slide.width"
          :height="slide.height"
          :alt="slide.alt"
          decoding="async"
          draggable="false" />
      </NuxtLink>

      <NuxtLink
        v-if="more"
        :to="to"
        class="gallery__slide gallery__slide--more"
        tabindex="-1"
        draggable="false">
        <img
          v-if="slides.length <= loaded"
          :src="blurredSrc"
          alt=""
          decoding="async"
          draggable="false" />
        <span class="gallery__more">{{ more.label }}</span>
      </NuxtLink>
    </div>

    <template v-if="slideCount > 1">
      <button
        type="button"
        class="gallery__arrow gallery__arrow--prev"
        aria-label="Previous photo"
        :disabled="active === 0"
        @click="go(-1)" />
      <button
        type="button"
        class="gallery__arrow gallery__arrow--next"
        aria-label="Next photo"
        :disabled="active >= slideCount - 1"
        @click="go(1)" />

      <div class="gallery__dots" aria-hidden="true">
        <span
          v-for="index in slideCount"
          :key="index"
          class="gallery__dot"
          :class="{ 'is-active': index - 1 === active }" />
      </div>
    </template>
  </div>
</template>

<script setup lang="ts">
import { computed, nextTick, ref, watch } from "vue";
import type { CarPhoto } from "~/types/car";

// A card is at most ~920px wide; 1600 covers retina screens.
const SRCSET_WIDTHS = [480, 800, 1200, 1600];
const FALLBACK_WIDTH = 1200;
// The "more photos" slide is a small photo blurred by the image service.
const BLURRED_WIDTH = 320;
const BLUR = 12;

const props = withDefaults(
  defineProps<{
    /** Photo slides in display order. */
    photos: CarPhoto[];
    /** Last slide leading to the detail page. */
    more?: { photo: CarPhoto; label: string } | null;
    /** Detail page of the car; every slide links to it. */
    to: string;
    /** `sizes` of the photos: the card width per breakpoint. */
    sizes: string;
    /** Load the first photo right away (cards above the fold). */
    eager?: boolean;
  }>(),
  { more: null, eager: false }
);

const track = ref<HTMLElement | null>(null);
const active = ref(0);
// Last slide whose photo is in the page. Only the cover at first (browsers
// would fetch the neighbouring slide of every card despite loading="lazy");
// after the first hover, touch or focus it stays one slide ahead.
const loaded = ref(0);

const slides = computed(() =>
  props.photos.map((photo) => ({
    src: photoUrl(photo, FALLBACK_WIDTH),
    srcset: photoSrcset(photo, SRCSET_WIDTHS) || undefined,
    width: photo.width,
    height: photo.height,
    alt: photo.alt,
  }))
);
const blurredSrc = computed(() =>
  props.more ? photoUrl(props.more.photo, BLURRED_WIDTH, { blur: BLUR }) : ""
);
const slideCount = computed(() => slides.value.length + (props.more ? 1 : 0));

const loadAhead = () => {
  loaded.value = Math.max(loaded.value, active.value + 1);
};

const syncActive = () => {
  const el = track.value;
  if (!el?.clientWidth) return;
  active.value = Math.round(el.scrollLeft / el.clientWidth);
  loadAhead();
};

// Smooth scrolling comes from CSS, so reduced motion is respected.
const go = (step: number) => {
  const el = track.value;
  if (!el) return;
  el.scrollTo({ left: (active.value + step) * el.clientWidth });
};

// Live editing can change the number of slides.
watch(slideCount, () => nextTick(syncActive));
</script>

<style lang="scss" scoped>
.gallery {
  // 1 = arrows and dots are visible. Touch devices always show them.
  --controls: 1;

  position: relative;
  aspect-ratio: 3 / 2;
  overflow: hidden;
  background: color(base);

  // With a mouse they appear on hover or keyboard focus. A parent (the card)
  // shows them as well by setting --gallery-controls: 1.
  @media (hover: hover) and (pointer: fine) {
    --controls: var(--gallery-controls, 0);

    &:hover,
    &:focus-within {
      --controls: 1;
    }
  }

  &__track {
    display: flex;
    height: 100%;
    overflow-x: auto;
    overflow-y: hidden;
    scroll-snap-type: x mandatory;
    scroll-behavior: smooth;
    overscroll-behavior-x: contain;
    scrollbar-width: none;

    &::-webkit-scrollbar {
      display: none;
    }

    @media (prefers-reduced-motion: reduce) {
      scroll-behavior: auto;
    }
  }

  &__slide {
    position: relative;
    flex: 0 0 100%;
    overflow: hidden;
    scroll-snap-align: start;
    scroll-snap-stop: always;

    img {
      display: block;
      width: 100%;
      height: 100%;
      object-fit: cover;
    }

    &--more {
      display: flex;
      align-items: center;
      justify-content: center;

      img {
        position: absolute;
        inset: 0;
      }

      &::before {
        content: "";
        position: absolute;
        inset: 0;
        z-index: 1;
        background: rgba(color(black), 0.4);
      }
    }
  }

  &__more {
    position: relative;
    z-index: 2;
    padding: space(16) space(24);
    border: pxToRem(1) solid rgba(color(black), 0.5);
    background: rgba(color(black), 0.7);
    color: color(primary);
    font-size: pxToRem(12);
    font-weight: $font-weight-medium;
    line-height: 1.6;
    text-align: center;
    transition: background-color 0.2s ease;
  }

  &__slide--more:hover &__more {
    background: color(black);
  }

  &__arrow {
    position: absolute;
    top: 50%;
    z-index: 2;
    display: grid;
    place-items: center;
    width: pxToRem(40);
    height: pxToRem(40);
    padding: 0;
    border: 0;
    border-radius: 50%;
    background: rgba(color(primary), 0.8);
    color: color(dark-grey);
    cursor: pointer;
    opacity: var(--controls);
    transform: translateY(-50%);
    transition:
      opacity 0.2s ease,
      visibility 0.2s ease,
      color 0.2s ease,
      background-color 0.2s ease;

    &::before {
      content: "";
      width: pxToRem(24);
      height: pxToRem(24);
      background: currentColor;
      -webkit-mask: url("@/assets/icons/chevron-left.svg") center / contain no-repeat;
      mask: url("@/assets/icons/chevron-left.svg") center / contain no-repeat;
    }

    &--prev {
      left: space(24);
    }

    &--next {
      right: space(24);

      &::before {
        transform: rotate(180deg);
      }
    }

    &:hover,
    &:focus-visible {
      background: color(primary);
      color: color(black);
    }

    &:disabled {
      opacity: 0;
      visibility: hidden;
    }
  }

  &__dots {
    position: absolute;
    bottom: space(24);
    left: 50%;
    z-index: 2;
    display: flex;
    gap: space(8);
    padding: space(8);
    border-radius: pxToRem(99);
    background: rgba(color(primary), 0.8);
    opacity: var(--controls);
    pointer-events: none;
    transform: translateX(-50%);
    transition: opacity 0.2s ease;

    @include blur-capable {
      backdrop-filter: blur(pxToRem(10));
    }
  }

  &__dot {
    width: pxToRem(8);
    height: pxToRem(8);
    border-radius: pxToRem(99);
    background: color(light-grey);
    transition:
      width 0.25s ease,
      background-color 0.25s ease;

    &.is-active {
      width: pxToRem(24);
      background: color(black);
    }
  }
}
</style>
