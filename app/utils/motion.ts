export const clamp = (value: number, min = 0, max = 1) =>
  Math.min(max, Math.max(min, value));

/** Easing for `progress` 0–1: moves fast first and lands softly. */
export const easeOutCubic = (progress: number) => 1 - (1 - clamp(progress)) ** 3;

export const prefersReducedMotion = () =>
  import.meta.client &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;
