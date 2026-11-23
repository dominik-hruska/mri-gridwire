export const clamp = (value: number, min = 0, max = 1) =>
  Math.min(max, Math.max(min, value));

/** 0 before `start`, 1 after `end`, linear in between. */
export const progressBetween = (value: number, start: number, end: number) =>
  clamp((value - start) / (end - start));

export const easeInOutCubic = (t: number) =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

/**
 * Animated blur filters stutter in iOS Safari, so blur is only used on
 * devices with a mouse/trackpad. Keep in sync with the blur-capable mixin.
 */
export const BLUR_MEDIA_QUERY = "(hover: hover) and (pointer: fine)";

export const canAnimateBlur = () =>
  import.meta.client && window.matchMedia(BLUR_MEDIA_QUERY).matches;

export const prefersReducedMotion = () =>
  import.meta.client &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;
