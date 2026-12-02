import { computed } from "vue";

/**
 * Storyblok Visual Editor parameters (_storyblok, _storyblok_tk[...]) of the
 * current URL. They are forwarded to the server API, which verifies them.
 */
export function useStoryblokEditor() {
  const route = useRoute();
  // Serialized first: navigating keeps the same string, so `query` keeps its
  // identity and data fetched with it is not loaded again.
  const serialized = computed(() => {
    const params: Record<string, string> = {};
    for (const [key, value] of Object.entries(route.query)) {
      if (key.startsWith("_storyblok") && typeof value === "string") params[key] = value;
    }
    return JSON.stringify(params);
  });
  const query = computed<Record<string, string>>(() => JSON.parse(serialized.value));
  return { query };
}
