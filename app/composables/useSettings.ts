import { computed } from "vue";
import type { SbStory, SettingsContent } from "~/types/storyblok";

export const SETTINGS_KEY = "storyblok-settings";

type SettingsResponse = { story: SbStory<SettingsContent> };

/** Loads the "settings" story. Call once, in app.vue. */
export function useSettingsFetch() {
  const { query } = useStoryblokEditor();
  return useFetch<SettingsResponse>("/api/storyblok/settings", {
    key: SETTINGS_KEY,
    query,
  });
}

/** Site-wide texts loaded by app.vue; undefined when Storyblok failed. */
export function useSettings() {
  const { data } = useNuxtData<SettingsResponse>(SETTINGS_KEY);
  return computed(() => data.value?.story.content);
}
