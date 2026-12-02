import { onMounted, watch, type Ref } from "vue";
import type { SbStory } from "~/types/storyblok";

/**
 * Live preview in the Storyblok Visual Editor: replaces the story in `data`
 * with the editor's draft on every change. Outside the editor it does nothing
 * (useStoryblokBridge checks the _storyblok URL parameter).
 */
export function useStoryblokLive<T extends { story: SbStory }>(
  data: Ref<T | undefined>
) {
  onMounted(() => {
    watch(
      () => data.value?.story.id,
      (id) => {
        if (!id) return;
        useStoryblokBridge(
          id,
          (story) => {
            if (data.value) {
              data.value = { ...data.value, story: story as unknown as SbStory };
            }
          },
          { resolveRelations: ["cars-section.cars"] }
        );
      },
      { immediate: true }
    );
  });
}
