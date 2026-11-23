<template>
  <section ref="heroRef" class="hero" :style="heroStyle">
    <div class="hero-fixed">
      <div class="container hero-content">
        <h1 class="hero-title" aria-label="GRIDWIRE">
          <span
            v-for="(char, index) in titleChars"
            :key="index"
            :class="['hero-char', { 'hero-char-animated': isAnimated }]"
            :style="{ animationDelay: `${index * letterStagger}s` }"
            aria-hidden="true">
            {{ char }}
          </span>
        </h1>
        <h4
          :class="[
            'hero-subtitle',
            'text-uppercase',
            { 'hero-subtitle-animated': isAnimated },
          ]">
          Platform
        </h4>
        <p :class="['hero-note', { 'hero-subtitle-animated': isAnimated }]">
          Under Construction! Please bear with us, while we are building the
          ultimate driving and motorsport portal.
        </p>
      </div>
    </div>
  </section>
</template>

<script lang="ts" setup>
import { computed, onMounted, onUnmounted, ref, watch } from "vue";
import type { HeroSectionProps } from "~/types/components";

const props = defineProps<HeroSectionProps>();

const title = "GRIDWIRE";
const letterStagger = 0.08;
const letterDuration = 1.25;
const subtitleLead = 0.4;
const titleChars = Array.from(title);
const titleAnimationTime =
  (titleChars.length - 1) * letterStagger + letterDuration;
const subtitleDelay = Math.max(0, titleAnimationTime - subtitleLead);
const FADE_START_RATIO = 0.9;
const FADE_END_RATIO = 0.57;
const fadeProgress = ref(0);
const heroStyle = computed(() => ({
  "--subtitle-delay": `${subtitleDelay}s`,
  "--hero-fade": `${1 - fadeProgress.value}`,
}));

const heroRef = ref<HTMLElement | null>(null);
const isAnimated = ref(false);
let observer: IntersectionObserver | null = null;
let rafId: number | null = null;

const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value));

const updateFadeProgress = () => {
  const targetElement = props.fadeTarget;
  if (!targetElement) {
    fadeProgress.value = 0;
    return;
  }

  const viewportHeight = Math.max(1, window.innerHeight);
  const start = viewportHeight * FADE_START_RATIO;
  const end = viewportHeight * FADE_END_RATIO;
  const range = Math.max(1, start - end);
  const targetTop = targetElement.getBoundingClientRect().top;
  const progress = (start - targetTop) / range;

  const clamped = clamp(progress, 0, 1);
  const eased = clamped * clamped * (3 - 2 * clamped);

  fadeProgress.value = eased;
};

const scheduleFadeUpdate = () => {
  if (rafId !== null) {
    return;
  }

  rafId = window.requestAnimationFrame(() => {
    rafId = null;
    updateFadeProgress();
  });
};

onMounted(() => {
  observer = new IntersectionObserver(
    (entries) => {
      const entry = entries[0];
      if (!entry) {
        return;
      }

      if (entry.isIntersecting && entry.intersectionRatio >= 0.4) {
        isAnimated.value = true;
        observer?.disconnect();
      }
    },
    { threshold: [0, 0.4, 1] }
  );

  if (heroRef.value) {
    observer.observe(heroRef.value);
  }

  scheduleFadeUpdate();
  window.addEventListener("scroll", scheduleFadeUpdate, { passive: true });
  window.addEventListener("resize", scheduleFadeUpdate);
});

watch(
  () => props.fadeTarget,
  () => {
    scheduleFadeUpdate();
  }
);

onUnmounted(() => {
  if (observer) {
    observer.disconnect();
  }

  if (rafId !== null) {
    window.cancelAnimationFrame(rafId);
    rafId = null;
  }

  window.removeEventListener("scroll", scheduleFadeUpdate);
  window.removeEventListener("resize", scheduleFadeUpdate);
});
</script>

<style lang="scss" scoped>
.hero {
  --nav-height: #{pxToRem(60)};
  --hero-fade: 1;
  min-height: calc(100vh - var(--nav-height));
  display: flex;
  align-items: center;
  justify-content: center;
  text-align: center;
  background: color(primary);
  color: color(black);

  &-fixed {
    position: fixed;
    top: var(--nav-height);
    left: 0;
    right: 0;
    height: calc(100vh - var(--nav-height));
    display: flex;
    align-items: center;
    justify-content: center;
    pointer-events: none;
    z-index: 2;
  }

  &-content {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: space(16);
    width: 100%;
    opacity: var(--hero-fade);
    will-change: opacity;
  }

  &-title {
    margin: 0;
    text-transform: uppercase;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: pxToRem(4);
    font-size: clamp(pxToRem(56), 12vw, pxToRem(220));
    line-height: 0.9;
  }

  &-char {
    display: inline-block;
    opacity: 0;
    transform: translateY(-140%);
    filter: blur(pxToRem(2));
    backface-visibility: hidden;
    will-change: transform, opacity, filter;
  }

  &-char-animated {
    animation: hero-drop-in 1.25s cubic-bezier(0.22, 0.8, 0.2, 1) forwards;
  }

  &-subtitle {
    margin: 0;
    letter-spacing: 0.08em;
    opacity: 0;
  }

  &-note {
    margin: 0;
    max-width: pxToRem(560);
    padding: 0 space(16);
    opacity: 0;
  }

  &-subtitle-animated {
    animation: subtitle-in 0.6s ease forwards var(--subtitle-delay);
  }
}

@keyframes hero-drop-in {
  0% {
    opacity: 0;
    transform: translateY(-140%);
    filter: blur(pxToRem(2));
  }

  60% {
    opacity: 1;
    transform: translateY(-8%);
    filter: blur(0);
  }

  100% {
    opacity: 1;
    transform: translateY(0);
    filter: blur(0);
  }
}

@keyframes subtitle-in {
  to {
    opacity: 1;
  }
}

@media (prefers-reduced-motion: reduce) {
  .hero {
    &-char,
    &-subtitle,
    &-note {
      animation: none;
      opacity: 1;
      transform: none;
      filter: none;
    }
  }
}
</style>
