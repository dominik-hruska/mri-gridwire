<template>
  <div
    ref="root"
    class="gallery"
    @pointerenter.once="loadAll"
    @focusin.once="loadAll"
    @keydown.left.prevent="go(-1)"
    @keydown.right.prevent="go(1)">
    <!-- tabindex: browsers make scroll containers a tab stop; the arrows are the keyboard way. -->
    <div
      ref="track"
      class="gallery__track"
      :class="{ 'is-dragging': dragging }"
      tabindex="-1"
      @scroll.passive="onScroll"
      @wheel.passive="onWheel"
      @touchstart.passive="stopSlide"
      @pointerdown="onPointerDown"
      @pointermove="onPointerMove"
      @pointerup="onPointerUp"
      @pointercancel="onPointerCancel"
      @lostpointercapture="onPointerCancel"
      @click.capture="onClickCapture">
      <NuxtLink
        v-for="(slide, index) in slides"
        :key="index"
        :to="to"
        class="gallery__slide"
        tabindex="-1"
        draggable="false">
        <img
          v-if="index <= loaded"
          class="gallery__photo"
          :class="{ 'is-pending': index > 0 && !shown[index] }"
          :loading="index === 0 && !eager ? 'lazy' : undefined"
          :fetchpriority="index === 0 ? undefined : 'low'"
          :sizes="slide.srcset ? sizes : undefined"
          :srcset="slide.srcset"
          :src="slide.src"
          :width="slide.width"
          :height="slide.height"
          :alt="slide.alt"
          decoding="async"
          draggable="false"
          @load="onPhotoLoad($event, index)" />
      </NuxtLink>

      <NuxtLink
        v-if="more"
        :to="to"
        class="gallery__slide gallery__slide--more"
        tabindex="-1"
        draggable="false">
        <img
          v-if="slides.length <= loaded"
          class="gallery__photo"
          :class="{ 'is-pending': !shown[slides.length] }"
          fetchpriority="low"
          :src="blurredSrc"
          alt=""
          decoding="async"
          draggable="false"
          @load="onPhotoLoad($event, slides.length)" />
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

      <!-- Not tab stops: the arrows (and the arrow keys) cover the keyboard. -->
      <div class="gallery__dots">
        <button
          v-for="index in slideCount"
          :key="index"
          type="button"
          class="gallery__dot"
          :class="{ 'is-active': index - 1 === active }"
          tabindex="-1"
          :aria-label="`Show photo ${index} of ${slideCount}`"
          :aria-current="index - 1 === active ? 'true' : undefined"
          @click="goTo(index - 1)" />
      </div>
    </template>
  </div>
</template>

<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from "vue";
import type { CarPhoto } from "~/types/car";

// A card is at most ~920px wide; 1600 covers retina screens.
const SRCSET_WIDTHS = [480, 800, 1200, 1600];
const FALLBACK_WIDTH = 1200;
// The "more photos" slide is a small photo blurred by the image service.
const BLURRED_WIDTH = 320;
const BLUR = 12;
// Length of the slide animation started by an arrow, a dot or a mouse drag.
const SLIDE_MS = 600;
// How far a pressed mouse must travel before it drags the photos instead of clicking.
const DRAG_START_PX = 6;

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

const root = ref<HTMLElement | null>(null);
const track = ref<HTMLElement | null>(null);
const active = ref(0);
// Last slide whose photo is in the page, see "Loading" below.
const loaded = ref(0);
// Photos that have arrived; the ones behind the cover fade in.
const shown = ref<boolean[]>([]);
const dragging = ref(false);

// Running slide animation (requestAnimationFrame id).
let frame = 0;
let drag: { pointerId: number; startX: number; startLeft: number; moved: boolean } | null = null;
// The click that ends a drag must not open the detail page.
let swallowClick = false;
let observer: IntersectionObserver | null = null;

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

// Loading: the cover comes with the page, the second photo when the card gets
// near the screen and the rest on the first hover, touch or focus. A photo
// that starts loading only when its slide moves in arrives after the
// animation and pops into an empty slide.
const load = (upTo: number) => {
  loaded.value = Math.max(loaded.value, Math.min(upTo, slideCount.value - 1));
};
const loadAll = () => load(slideCount.value - 1);

// Decoded before it shows, so a late photo fades in whole.
const onPhotoLoad = async (event: Event, index: number) => {
  const img = event.target as HTMLImageElement;
  await img.decode?.().catch(() => {});
  shown.value[index] = true;
};

const setSnap = (on: boolean) => {
  if (track.value) track.value.style.scrollSnapType = on ? "" : "none";
};

/** Scroll position at which the slide fills the gallery. */
const slideOffset = (el: HTMLElement, index: number) => {
  const slide = el.children[index];
  if (!slide) return el.scrollLeft;
  return el.scrollLeft + slide.getBoundingClientRect().left - el.getBoundingClientRect().left;
};

// An arrow hides on the first and the last slide; keyboard focus moves to the other one.
const keepFocus = () => {
  const focused = document.activeElement;
  if (!(focused instanceof HTMLButtonElement) || !root.value?.contains(focused)) return;
  nextTick(() => {
    if (!focused.disabled) return;
    root.value?.querySelector<HTMLButtonElement>(".gallery__arrow:enabled")?.focus();
  });
};

/** Slides to the given photo; the dots and arrows follow right away. */
const goTo = (index: number) => {
  const el = track.value;
  if (!el) return;
  const target = clamp(index, 0, slideCount.value - 1);
  active.value = target;
  loadAll();
  keepFocus();

  cancelAnimationFrame(frame);
  const from = el.scrollLeft;
  const to = slideOffset(el, target);
  const finish = () => {
    frame = 0;
    el.scrollLeft = to;
    setSnap(true);
  };
  if (prefersReducedMotion() || Math.abs(to - from) < 1) return finish();

  // Snapping would pull every step of the animation to the nearest slide.
  setSnap(false);
  const start = performance.now();
  const step = (now: number) => {
    const progress = (now - start) / SLIDE_MS;
    if (progress >= 1) return finish();
    el.scrollLeft = from + (to - from) * easeOutCubic(progress);
    frame = requestAnimationFrame(step);
  };
  frame = requestAnimationFrame(step);
};

const go = (step: number) => goTo(active.value + step);

/** Hands the gallery back to native scrolling (swipe, trackpad). */
const stopSlide = () => {
  if (!frame) return;
  cancelAnimationFrame(frame);
  frame = 0;
  setSnap(true);
};

const onWheel = (event: WheelEvent) => {
  if (Math.abs(event.deltaX) > Math.abs(event.deltaY)) stopSlide();
};

const onScroll = () => {
  const el = track.value;
  // During the animation `active` already points at the target slide.
  if (!el?.clientWidth || frame) return;
  active.value = clamp(Math.round(el.scrollLeft / el.clientWidth), 0, slideCount.value - 1);
  loadAll();
};

// Mouse drag. Touch and trackpad scroll the track natively.
const onPointerDown = (event: PointerEvent) => {
  swallowClick = false;
  const el = track.value;
  if (!el || event.pointerType !== "mouse" || event.button !== 0) return;
  drag = {
    pointerId: event.pointerId,
    startX: event.clientX,
    startLeft: el.scrollLeft,
    moved: false,
  };
};

const endDrag = (event: PointerEvent, cancelled: boolean) => {
  const el = track.value;
  if (!drag || !el || event.pointerId !== drag.pointerId) return;
  const { moved, startX, startLeft } = drag;
  drag = null;
  if (!moved) return;

  dragging.value = false;
  swallowClick = !cancelled;
  const width = el.clientWidth;
  goTo(
    cancelled
      ? Math.round(el.scrollLeft / width)
      : slideAfterDrag(Math.round(startLeft / width), event.clientX - startX, width, slideCount.value)
  );
};

const onPointerMove = (event: PointerEvent) => {
  const el = track.value;
  if (!drag || !el || event.pointerId !== drag.pointerId) return;
  // The button was released somewhere the gallery did not hear about.
  if (!(event.buttons & 1)) return endDrag(event, true);
  if (!drag.moved) {
    if (Math.abs(event.clientX - drag.startX) < DRAG_START_PX) return;
    // From here the photos follow the mouse.
    if (frame) {
      // Caught in the middle of an animation: carry on from where they are.
      cancelAnimationFrame(frame);
      frame = 0;
      drag.startX = event.clientX;
      drag.startLeft = el.scrollLeft;
    }
    drag.moved = true;
    setSnap(false);
    el.setPointerCapture(event.pointerId);
    dragging.value = true;
    loadAll();
  }
  el.scrollLeft = drag.startLeft - (event.clientX - drag.startX);
};
const onPointerUp = (event: PointerEvent) => endDrag(event, false);
const onPointerCancel = (event: PointerEvent) => endDrag(event, true);

const onClickCapture = (event: MouseEvent) => {
  if (!swallowClick) return;
  swallowClick = false;
  event.preventDefault();
  event.stopPropagation();
};

onMounted(() => {
  if (!root.value || slideCount.value < 2) return;
  observer = new IntersectionObserver(
    (entries) => {
      if (!entries.some((entry) => entry.isIntersecting)) return;
      load(1);
      observer?.disconnect();
    },
    { rootMargin: "200px" }
  );
  observer.observe(root.value);
});

onBeforeUnmount(() => {
  cancelAnimationFrame(frame);
  observer?.disconnect();
});

// Live editing can change the number of slides.
watch(slideCount, () => nextTick(onScroll));
</script>

<style lang="scss" scoped>
.gallery {
  // 1 = arrows and dots are visible. Touch devices always show them.
  --controls: 1;

  position: relative;
  aspect-ratio: 3 / 2;
  overflow: hidden;
  background: color(base);
  -webkit-user-select: none;
  user-select: none;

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
    overscroll-behavior-x: contain;
    scrollbar-width: none;

    &::-webkit-scrollbar {
      display: none;
    }

    &.is-dragging {
      cursor: grabbing;
    }
  }

  &__slide {
    position: relative;
    flex: 0 0 100%;
    overflow: hidden;
    scroll-snap-align: start;
    scroll-snap-stop: always;
    -webkit-user-drag: none;

    &--more {
      display: flex;
      align-items: center;
      justify-content: center;

      .gallery__photo {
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

  &__photo {
    display: block;
    width: 100%;
    height: 100%;
    object-fit: cover;
    transition: opacity 0.3s ease;
    -webkit-user-drag: none;

    &.is-pending {
      opacity: 0;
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
    // The 8px gaps are the dots' own padding, so a click anywhere in the
    // pill hits a dot and never the link underneath.
    padding-inline: space(4);
    border-radius: pxToRem(99);
    background: rgba(color(primary), 0.8);
    opacity: var(--controls);
    transform: translateX(-50%);
    transition: opacity 0.2s ease;

    @include blur-capable {
      backdrop-filter: blur(pxToRem(10));
    }
  }

  &__dot {
    position: relative;
    box-sizing: content-box;
    width: pxToRem(8);
    padding: space(8) space(4);
    border: 0;
    background: none;
    cursor: pointer;
    transition: width 0.3s ease;

    // The visible dot.
    &::before {
      content: "";
      display: block;
      height: pxToRem(8);
      border-radius: pxToRem(99);
      // Darker than the light grey in Figma, which disappears on the light pill.
      background: color(grey);
      transition: background-color 0.3s ease;
    }

    // Taller hit area for fingers.
    &::after {
      content: "";
      position: absolute;
      inset: pxToRem(-10) 0;
    }

    &:hover::before {
      background: color(dark-grey);
    }

    &.is-active {
      width: pxToRem(24);

      &::before {
        background: color(black);
      }
    }
  }
}
</style>
