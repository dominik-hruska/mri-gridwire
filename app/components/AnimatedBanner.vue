<template>
  <section class="marquee-banner" aria-hidden="true">
    <div
      v-for="({ side, reverse }, idx) in strips"
      :key="side"
      :class="[
        'marquee-strip',
        side === 'back' ? 'marquee-strip--back' : 'marquee-strip--front',
      ]">
      <div
        :class="[
          'marquee-inner',
          side === 'back' ? 'marquee-inner--back' : 'marquee-inner--front',
        ]">
        <div
          :class="['marquee-track', reverse ? 'marquee-track--reverse' : null]">
          <span class="marquee-text">{{ marqueeText }}</span>
          <span class="marquee-text" aria-hidden="true">{{ marqueeText }}</span>
        </div>
      </div>
    </div>
  </section>
</template>

<script lang="ts" setup>
import { computed } from "vue";

const props = defineProps<{ text: string }>();

const repeatCount = 20;
const marqueeText = computed(() =>
  Array.from({ length: repeatCount }, () => `• ${props.text}`).join(" ")
);

const strips = [
  { side: "back", reverse: true },
  { side: "front", reverse: false },
] as const;
</script>

<style lang="scss" scoped>
.marquee-banner {
  position: relative;
  width: 100%;
  pointer-events: none;
  padding-block: clamp(pxToRem(48), 10vw, pxToRem(120));
  --front-angle: 5deg;
  --back-angle: -5deg;
  --marquee-speed: 100s;

  @include media-up(sm) {
    --front-angle: 3deg;
    --back-angle: -3deg;
  }
}

.marquee-strip {
  position: absolute;
  left: pxToRem(0);
  right: pxToRem(0);
}

.marquee-inner {
  width: 100%;
  overflow: hidden;
  border: pxToRem(2) solid color(black);

  &--front {
    transform: skewY(calc(var(--front-angle) * -1));
    background: #cac8c5;
    padding: pxToRem(10) pxToRem(0);

    @include media-up(xl) {
      padding: pxToRem(30) pxToRem(0);
    }
  }

  &--back {
    transform: skewY(calc(var(--back-angle) * -1));
    background: color(dark-green);
    color: color(base);
    padding: pxToRem(10) pxToRem(0);

    @include media-up(xl) {
      padding: pxToRem(30) pxToRem(0);
    }
  }
}

.marquee-track {
  display: inline-flex;
  will-change: transform;
  animation: marquee var(--marquee-speed) linear infinite;

  &--reverse {
    animation-direction: reverse;
  }
}

.marquee-text {
  font-family: $font-heading;
  font-size: clamp(pxToRem(22), 4vw, pxToRem(44));
  text-transform: uppercase;
  white-space: nowrap;
  padding-inline: clamp(pxToRem(24), 5vw, pxToRem(60));
  flex-shrink: 0;
}

@keyframes marquee {
  from {
    transform: translateX(0);
  }
  to {
    transform: translateX(-50%);
  }
}
</style>
