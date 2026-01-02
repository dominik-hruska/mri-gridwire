<template>
  <section ref="heroRef" class="hero" :style="heroStyle">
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
    </div>
  </section>
</template>

<script setup>
import { onMounted, onUnmounted, ref } from "vue";

const title = "GRIDWIRE";
const letterStagger = 0.08;
const letterDuration = 1.25;
const subtitleLead = 0.4;
const titleChars = Array.from(title);
const titleAnimationTime =
  (titleChars.length - 1) * letterStagger + letterDuration;
const subtitleDelay = Math.max(0, titleAnimationTime - subtitleLead);
const heroStyle = {
  "--subtitle-delay": `${subtitleDelay}s`,
};

const heroRef = ref(null);
const isAnimated = ref(false);
let observer;

onMounted(() => {
  observer = new IntersectionObserver(
    ([entry]) => {
      if (entry.isIntersecting && entry.intersectionRatio >= 0.4) {
        isAnimated.value = true;
        observer.disconnect();
      }
    },
    { threshold: [0, 0.4, 1] }
  );

  if (heroRef.value) {
    observer.observe(heroRef.value);
  }
});

onUnmounted(() => {
  if (observer) {
    observer.disconnect();
  }
});
</script>

<style lang="scss" scoped>
.hero {
  --nav-height: #{pxToRem(60)};
  min-height: calc(100vh - var(--nav-height));
  display: flex;
  align-items: center;
  justify-content: center;
  text-align: center;
  background: color(primary);
  color: color(black);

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
    &-subtitle {
      animation: none;
      opacity: 1;
      transform: none;
      filter: none;
    }
  }
}
</style>
