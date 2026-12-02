<template>
  <div v-editable="blok" class="stack" :class="{ 'page-offset': !startsWithHero }">
    <StoryblokComponent
      v-for="item in blok.body"
      :key="item._uid"
      :blok="item as RenderableBlok" />
  </div>
</template>

<script lang="ts" setup>
import { computed } from "vue";
import type { PageContent, RenderableBlok, SbStory } from "~/types/storyblok";

const props = defineProps<{ blok: PageContent; story?: SbStory }>();

const startsWithHero = computed(() => props.blok.body?.[0]?.component === "hero");

useSeoMeta({
  title: () => props.blok.seo_title || undefined,
  description: () => props.blok.seo_description || undefined,
});
</script>

<style lang="scss" scoped>
// Pages without a hero start below the navbar (like the old /motors page).
.page-offset {
  padding-top: space(48);
}

// Pages without a hero end like the old /motors page: 12vh at every width.
.page-offset > :deep(:last-child) {
  margin-bottom: space(120);
}

// The intro follows the hero directly; the hero's pinned scroll area already
// provides the spacing.
.stack > :deep(.hero-block) {
  margin-bottom: 0;
}
</style>
