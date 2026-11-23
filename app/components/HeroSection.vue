<template>
  <section ref="heroRef" class="hero" :class="{ 'is-intro': introStarted }">
    <div ref="stageRef" class="hero-stage">
      <div class="container hero-content">
        <h1 class="hero-title" aria-label="GRIDWIRE">
          <span
            v-for="(char, index) in titleChars"
            :key="index"
            ref="charRefs"
            class="hero-char"
            aria-hidden="true">
            <span
              class="hero-char-inner"
              :style="{ animationDelay: `${introDelay(index)}s` }">
              {{ char }}
            </span>
          </span>
        </h1>

        <div ref="platformRef" class="hero-layer">
          <h4 class="hero-subtitle text-uppercase">Platform</h4>
        </div>

        <div ref="noteRef" class="hero-layer">
          <p class="hero-note">
            Under Construction! Please bear with us, while we are building the
            ultimate driving and motorsport portal.
          </p>
        </div>
      </div>

      <span
        class="hero-scroll-cue"
        :class="{ 'is-hidden': hasScrolled }"
        aria-hidden="true" />
    </div>
  </section>
</template>

<script lang="ts" setup>
import { onMounted, ref } from "vue";
import { useScrollFrame } from "~/composables/useScrollFrame";
import {
  canAnimateBlur,
  clamp,
  easeInOutCubic,
  progressBetween,
} from "~/utils/motion";

const titleChars = Array.from("GRIDWIRE");

// Intro: letters appear from the middle outwards.
const INTRO_STAGGER = 0.07;
const introDelay = (index: number) =>
  Math.abs(index - (titleChars.length - 1) / 2) * INTRO_STAGGER;

// Scroll: every letter leaves at its own speed (parallax).
const LETTER_SPEEDS = [1, 0.55, 1.35, 0.8, 1.15, 0.5, 0.95, 1.25];
const LETTER_TRAVEL = 0.6; // of the stage height
const LETTER_BLUR = 8; // px at full speed
// PLATFORM and the note move slower than the letters.
const LAYER_TRAVEL = [0.1, 0.15];
const LAYER_BLUR = 6;

const heroRef = ref<HTMLElement | null>(null);
const stageRef = ref<HTMLElement | null>(null);
const charRefs = ref<HTMLElement[]>([]);
const platformRef = ref<HTMLElement | null>(null);
const noteRef = ref<HTMLElement | null>(null);
const introStarted = ref(false);
const hasScrolled = ref(false);
// Blur only where it animates smoothly (not on iOS / touch devices).
let blurEnabled: boolean | null = null;

const blurFilter = (amount: number) =>
  blurEnabled && amount > 0 ? `blur(${amount}px)` : "";

const updateScatter = () => {
  const hero = heroRef.value;
  const stage = stageRef.value;
  if (!hero || !stage) return;
  blurEnabled ??= canAnimateBlur();

  // 0 at the top of the page, 1 when the pinned hero is released.
  const stageHeight = stage.offsetHeight;
  const pinnedDistance = Math.max(1, hero.offsetHeight - stageHeight);
  const progress = clamp(-hero.getBoundingClientRect().top / pinnedDistance);
  const eased = easeInOutCubic(progress);

  hasScrolled.value = progress > 0.02;

  charRefs.value.forEach((char, index) => {
    const speed = LETTER_SPEEDS[index % LETTER_SPEEDS.length]!;
    const offset = -eased * speed * stageHeight * LETTER_TRAVEL;
    char.style.transform = `translate3d(0, ${offset}px, 0)`;
    char.style.filter = blurFilter(progress * speed * LETTER_BLUR);
    char.style.opacity = String(1 - progressBetween(progress, 0.3, 0.85));
  });

  [platformRef.value, noteRef.value].forEach((layer, index) => {
    if (!layer) return;
    const offset = -eased * stageHeight * LAYER_TRAVEL[index]!;
    layer.style.transform = `translate3d(0, ${offset}px, 0)`;
    layer.style.filter = blurFilter(progress * LAYER_BLUR);
    layer.style.opacity = String(1 - progressBetween(progress, 0.05, 0.5));
  });
};

useScrollFrame(updateScatter);

onMounted(async () => {
  // Start the intro once the heading font is ready, so letters don't swap
  // fonts mid-animation.
  await document.fonts.ready;
  introStarted.value = true;
});
</script>

<style lang="scss" scoped>
.hero {
  --nav-height: #{pxToRem(60)};
  --stage-height: calc(100vh - var(--nav-height));
  // Extra height keeps the hero pinned while the letters fly away.
  height: calc(var(--stage-height) * 1.8);
  position: relative;
  text-align: center;
  background: color(primary);
  color: color(black);

  &-stage {
    position: sticky;
    top: var(--nav-height);
    height: var(--stage-height);
    display: flex;
    align-items: center;
    justify-content: center;
    overflow: hidden;
  }

  &-content {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: space(16);
    width: 100%;
  }

  &-title {
    margin: 0;
    text-transform: uppercase;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 0.12em;
    font-size: clamp(pxToRem(56), 12vw, pxToRem(220));
    line-height: 0.9;
    transition: gap 1.8s $ease-out-expo;
  }

  &-char,
  &-layer {
    display: inline-block;
    will-change: transform, opacity;

    @include blur-capable {
      will-change: transform, opacity, filter;
    }
  }

  &-char-inner {
    display: inline-block;
    opacity: 0;
    transform: translateY(45%) scale(1.06);

    @include blur-capable {
      filter: blur(pxToRem(14));
    }
  }

  &-subtitle {
    margin: 0;
    letter-spacing: 0.6em;
    opacity: 0;

    @include blur-capable {
      filter: blur(pxToRem(6));
    }
  }

  &-note {
    margin: 0;
    max-width: pxToRem(560);
    padding: 0 space(16);
    opacity: 0;
    transform: translateY(pxToRem(14));
  }

  &-scroll-cue {
    position: absolute;
    bottom: space(24);
    left: 50%;
    width: pxToRem(1);
    height: pxToRem(48);
    background: linear-gradient(color(black), transparent);
    transform: translateX(-50%);
    transform-origin: top;
    opacity: 0;
    transition: opacity 0.6s ease;

    &.is-hidden {
      visibility: hidden;
    }
  }

  &.is-intro {
    .hero-title {
      gap: 0.03em;
    }

    .hero-char-inner {
      animation: hero-rise 1.5s $ease-out-expo forwards;
    }

    .hero-subtitle {
      animation: hero-platform 1.4s $ease-out-expo 0.9s forwards;
    }

    .hero-note {
      animation: hero-note 1.2s $ease-out-expo 1.25s forwards;
    }

    .hero-scroll-cue {
      opacity: 0.5;
      transition-delay: 2s;
      animation: hero-scroll-cue 2s ease-in-out 2s infinite;
    }
  }
}

// `filter: none` (not blur(0)) so touch devices, which start without blur,
// never get a filter applied.
@keyframes hero-rise {
  to {
    opacity: 1;
    transform: none;
    filter: none;
  }
}

@keyframes hero-platform {
  to {
    opacity: 1;
    letter-spacing: 0.08em;
    filter: none;
  }
}

@keyframes hero-note {
  to {
    opacity: 1;
    transform: none;
  }
}

@keyframes hero-scroll-cue {
  0%,
  100% {
    transform: translateX(-50%) scaleY(0.4);
  }

  50% {
    transform: translateX(-50%) scaleY(1);
  }
}

@media (prefers-reduced-motion: reduce) {
  .hero {
    height: var(--stage-height);

    &-title {
      gap: 0.03em;
      transition: none;
    }

    &-char-inner,
    &-subtitle,
    &-note {
      animation: none !important;
      opacity: 1;
      transform: none;
      filter: none;
    }

    &-subtitle {
      letter-spacing: 0.08em;
    }

    &-scroll-cue {
      display: none;
    }
  }
}
</style>
