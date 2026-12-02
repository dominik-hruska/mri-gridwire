<template>
  <StoryblokComponent v-if="story" :blok="story.content as RenderableBlok" :story="story" />
</template>

<script lang="ts" setup>
import { computed } from "vue";
import type { RenderableBlok } from "~/types/storyblok";

definePageMeta({ key: (route) => route.path });

// Story types that are pages; everything else (e.g. settings) is a 404.
const RENDERABLE = ["page", "car"];

const route = useRoute();
const parts = route.params.slug;
const slug = (Array.isArray(parts) ? parts.join("/") : String(parts ?? "")) || "home";

const settings = useSettings();
const { data, error } = await useStory(slug);
const story = computed(() => data.value?.story);
useStoryblokLive(data);

if (error.value && error.value.statusCode !== 404) {
  throw createError({
    statusCode: error.value.statusCode ?? 500,
    statusMessage: error.value.statusMessage,
    fatal: true,
  });
}
if (!settings.value) {
  throw createError({
    statusCode: 502,
    statusMessage: "Storyblok settings are not available",
    fatal: true,
  });
}
if (!story.value || !RENDERABLE.includes(story.value.content.component)) {
  throw createError({ statusCode: 404, statusMessage: "Page not found", fatal: true });
}
</script>
