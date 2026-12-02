<template>
  <section class="hero">
    <div class="hero-stage">
      <div class="container hero-content">
        <h1 class="hero-title" :aria-label="title">
          <span
            v-for="(char, index) in titleChars"
            :key="index"
            class="hero-char"
            :style="letterStyle(index)"
            aria-hidden="true">
            <span class="hero-char-inner">{{ char }}</span>
          </span>
        </h1>

        <div v-if="subtitle" class="hero-layer" style="--travel-ratio: 0.1">
          <h4 class="hero-subtitle text-uppercase">{{ subtitle }}</h4>
        </div>

        <div v-if="note" class="hero-layer" style="--travel-ratio: 0.15">
          <p class="hero-note">{{ note }}</p>
        </div>
      </div>

      <div class="hero-scroll-cue" aria-hidden="true"><span /></div>
    </div>
  </section>
</template>

<script lang="ts" setup>
import { computed } from "vue";

// All motion is pure CSS: the intro starts as soon as the page is painted
// (no waiting for JS or fonts) and the scroll effect uses CSS scroll-driven
// animations, which browsers run off the main thread. iOS Safari stutters
// with JS-driven scroll effects.

const props = defineProps<{ title: string; subtitle?: string; note?: string }>();

const titleChars = computed(() => Array.from(props.title));

// Intro: letters appear from the middle outwards.
const INTRO_STAGGER = 0.07;
// Scroll: every letter leaves at its own speed (parallax).
const LETTER_SPEEDS = [1, 0.55, 1.35, 0.8, 1.15, 0.5, 0.95, 1.25];

const letterStyle = (index: number) => ({
  "--intro-delay": `${(Math.abs(index - (titleChars.value.length - 1) / 2) * INTRO_STAGGER).toFixed(2)}s`,
  "--speed": LETTER_SPEEDS[index % LETTER_SPEEDS.length],
});
</script>

<style lang="scss" scoped>
$ease-in-out-cubic: cubic-bezier(0.65, 0, 0.35, 1);

.hero {
  --nav-height: #{pxToRem(60)};
  --stage-height: calc(100vh - var(--nav-height));
  position: relative;
  height: var(--stage-height);
  text-align: center;
  background: color(primary);
  color: color(black);

  &-stage {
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
    gap: 0.03em;
    font-size: clamp(pxToRem(56), 12vw, pxToRem(220));
    line-height: 0.9;
    animation: hero-title-gap 1.8s $ease-out-expo both;
  }

  &-char,
  &-layer {
    display: inline-block;
  }

  &-char-inner {
    display: inline-block;
    animation: hero-rise 1.5s $ease-out-expo var(--intro-delay) both;
  }

  &-subtitle {
    margin: 0;
    letter-spacing: 0.08em;
    animation: hero-platform 1.4s $ease-out-expo 0.9s both;
  }

  &-note {
    margin: 0;
    max-width: pxToRem(560);
    padding: 0 space(16);
    animation: hero-note 1.2s $ease-out-expo 1.25s both;
  }

  &-scroll-cue {
    position: absolute;
    bottom: space(24);
    left: 50%;
    transform: translateX(-50%);

    span {
      display: block;
      width: pxToRem(1);
      height: pxToRem(48);
      background: linear-gradient(color(black), transparent);
      opacity: 0.5;
      transform-origin: top;
      animation:
        hero-cue-in 0.6s ease 2s both,
        hero-cue-pulse 2s ease-in-out 2s infinite;
    }
  }

  // Blur animates smoothly only with a mouse/trackpad (see blur-capable).
  @include blur-capable {
    &-char-inner {
      animation-name: hero-rise-blur;
    }

    &-subtitle {
      animation-name: hero-platform-blur;
    }
  }
}

// Scroll effect: the hero stays pinned while the letters fly away.
// Browsers without scroll-driven animations keep a static hero.
@supports (animation-timeline: view()) {
  .hero {
    height: calc(var(--stage-height) * 1.8);
    // Progress 0 at the top of the page, 1 when the pinned hero is released.
    view-timeline-name: --hero;
    view-timeline-inset: var(--nav-height) 0;

    &-stage {
      position: sticky;
      top: var(--nav-height);
    }

    &-char,
    &-layer {
      animation:
        hero-scatter-move $ease-in-out-cubic both,
        hero-scatter-fade linear both;
      animation-timeline: --hero;
      animation-range: contain 0% contain 100%;
    }

    &-char {
      --travel: calc(var(--stage-height) * 0.6 * var(--speed));
    }

    &-layer {
      --travel: calc(var(--stage-height) * var(--travel-ratio));
      animation-name: hero-scatter-move, hero-layer-fade;
    }

    &-scroll-cue {
      animation: hero-cue-hide linear both;
      animation-timeline: --hero;
      animation-range: contain 0% contain 4%;
    }

    @include blur-capable {
      &-char,
      &-layer {
        animation:
          hero-scatter-move $ease-in-out-cubic both,
          hero-scatter-fade linear both,
          hero-scatter-blur linear both;
        animation-timeline: --hero;
        animation-range: contain 0% contain 100%;
      }

      &-char {
        --blur: calc(var(--speed) * 8px);
      }

      &-layer {
        --blur: 6px;
        animation-name: hero-scatter-move, hero-layer-fade, hero-scatter-blur;
      }
    }
  }
}

// Intro
@keyframes hero-title-gap {
  from {
    gap: 0.12em;
  }
}

@keyframes hero-rise {
  from {
    opacity: 0;
    transform: translateY(45%) scale(1.06);
  }
}

@keyframes hero-rise-blur {
  from {
    opacity: 0;
    transform: translateY(45%) scale(1.06);
    filter: blur(14px);
  }
}

@keyframes hero-platform {
  from {
    opacity: 0;
    letter-spacing: 0.6em;
  }
}

@keyframes hero-platform-blur {
  from {
    opacity: 0;
    letter-spacing: 0.6em;
    filter: blur(6px);
  }
}

@keyframes hero-note {
  from {
    opacity: 0;
    transform: translateY(14px);
  }
}

@keyframes hero-cue-in {
  from {
    opacity: 0;
  }
}

@keyframes hero-cue-pulse {
  0%,
  100% {
    transform: scaleY(0.4);
  }

  50% {
    transform: scaleY(1);
  }
}

// Scroll
@keyframes hero-scatter-move {
  to {
    transform: translate3d(0, calc(var(--travel) * -1), 0);
  }
}

@keyframes hero-scatter-fade {
  0%,
  30% {
    opacity: 1;
  }

  85%,
  100% {
    opacity: 0;
  }
}

@keyframes hero-layer-fade {
  0%,
  5% {
    opacity: 1;
  }

  50%,
  100% {
    opacity: 0;
  }
}

@keyframes hero-scatter-blur {
  to {
    filter: blur(var(--blur));
  }
}

@keyframes hero-cue-hide {
  to {
    opacity: 0;
    visibility: hidden;
  }
}

@media (prefers-reduced-motion: reduce) {
  .hero {
    height: var(--stage-height);

    &,
    * {
      animation: none !important;
    }

    &-stage {
      position: static;
    }

    &-scroll-cue {
      display: none;
    }
  }
}
</style>
