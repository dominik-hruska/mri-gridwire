<template>
  <CarDetail
    v-if="listing && labels"
    v-editable="blok"
    :listing="listing"
    :related="related"
    :labels="labels" />
</template>

<script lang="ts" setup>
import { computed } from "vue";
import CarDetail from "~/components/Motors/CarDetail.vue";
import type { CarContent, SbStory } from "~/types/storyblok";

const RELATED_CARS = 3;

const props = defineProps<{ blok: CarContent; story: SbStory<CarContent> }>();

const settings = useSettings();
const cars = await useCars();

const listing = computed(() =>
  settings.value
    ? toCarListing({ ...props.story, content: props.blok }, settings.value)
    : null
);
const labels = computed(() => (settings.value ? carDetailLabels(settings.value) : null));
const related = computed(() =>
  cars.value.filter((car) => car.slug !== props.story.slug).slice(0, RELATED_CARS)
);

const truncate = (text: string, max: number) =>
  text.length > max ? `${text.slice(0, max - 1).trimEnd()}…` : text;

// The cover is the picture a shared link shows.
const cover = computed(() => listing.value?.photos[0]);

useSeoMeta({
  title: () => props.blok.name,
  ogTitle: () => props.blok.name,
  description: () => truncate(props.blok.about ?? "", 160) || undefined,
  ogDescription: () => truncate(props.blok.about ?? "", 160) || undefined,
  ogImage: () => (cover.value ? shareImageUrl(cover.value) : undefined),
  ogImageWidth: () => (cover.value ? SHARE_IMAGE.width : undefined),
  ogImageHeight: () => (cover.value ? SHARE_IMAGE.height : undefined),
  ogImageAlt: () => cover.value?.alt,
  twitterCard: () => (cover.value ? "summary_large_image" : undefined),
});
</script>
