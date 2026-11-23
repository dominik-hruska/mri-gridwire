import type { Directive } from "vue";

/**
 * v-reveal: fades and slides the element in when it scrolls into view.
 * Optional value is a delay in seconds, e.g. v-reveal="0.15".
 * Styles live in assets/scss/_motion.scss.
 */
export default defineNuxtPlugin((nuxtApp) => {
  let observer: IntersectionObserver | null = null;

  const getObserver = () => {
    observer ??= new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          entry.target.classList.add("is-revealed");
          observer?.unobserve(entry.target);
        }
      },
      { threshold: 0.15 }
    );
    return observer;
  };

  const delayStyle = (delay?: number) =>
    delay ? { "--reveal-delay": `${delay}s` } : undefined;

  const reveal: Directive<HTMLElement, number | undefined> = {
    getSSRProps: (binding) => ({
      class: "reveal",
      style: delayStyle(binding.value),
    }),
    mounted(el, binding) {
      el.classList.add("reveal");
      if (binding.value) {
        el.style.setProperty("--reveal-delay", `${binding.value}s`);
      }
      getObserver().observe(el);
    },
    unmounted(el) {
      observer?.unobserve(el);
    },
  };

  nuxtApp.vueApp.directive("reveal", reveal);
});
