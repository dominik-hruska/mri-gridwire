import { computed } from "vue";
import type { SbStory } from "~/types/storyblok";

/** Story for a URL path ("home" = homepage), via the server API. */
export function useStory(slug: string) {
  const { query } = useStoryblokEditor();
  return useFetch<{ story: SbStory }>("/api/storyblok/story", {
    key: `storyblok-story:${slug}`,
    query: computed(() => ({ slug, ...query.value })),
  });
}
