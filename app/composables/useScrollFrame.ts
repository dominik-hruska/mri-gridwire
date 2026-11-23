import { onBeforeUnmount, onMounted } from "vue";
import { prefersReducedMotion } from "~/utils/motion";

/**
 * Runs `onFrame` at most once per animation frame while the page scrolls or
 * resizes. Does nothing for users who prefer reduced motion, so the
 * component's default (static) state must be the final one.
 */
export const useScrollFrame = (onFrame: () => void) => {
  let frame: number | null = null;

  const schedule = () => {
    if (frame !== null) return;
    frame = window.requestAnimationFrame(() => {
      frame = null;
      onFrame();
    });
  };

  onMounted(() => {
    if (prefersReducedMotion()) return;
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    schedule();
  });

  onBeforeUnmount(() => {
    window.removeEventListener("scroll", schedule);
    window.removeEventListener("resize", schedule);
    if (frame !== null) window.cancelAnimationFrame(frame);
  });

  return { schedule };
};
