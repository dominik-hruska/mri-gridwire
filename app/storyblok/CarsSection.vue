<template>
  <section v-editable="blok">
    <div class="container mb-48">
      <component
        :is="blok.heading_size === 'large' ? 'h2' : 'h3'"
        v-reveal
        class="text-uppercase"
        :class="{ 'mb-8': blok.text }">
        {{ blok.heading }}
      </component>
      <p v-if="blok.text" v-reveal="0.1" class="color-dark-grey">
        {{ blok.text }}
      </p>
    </div>

    <CarItems
      v-if="cardLabels"
      :cars="cars"
      :labels="cardLabels"
      :variant="blok.layout === 'three-columns' ? 'showcase' : 'default'" />

    <div v-if="blok.button_label && buttonLink" v-reveal class="container btn-wrapper">
      <Button :to="buttonLink">{{ blok.button_label }}</Button>
    </div>
  </section>
</template>

<script lang="ts" setup>
import { computed } from "vue";
import Button from "~/components/Button.vue";
import CarItems from "~/components/Motors/CarItems.vue";
import type { CarContent, CarsSectionBlok, SbStory } from "~/types/storyblok";

const props = defineProps<{ blok: CarsSectionBlok }>();

const settings = useSettings();
const allCars = await useCars();

const isCarStory = (car: SbStory<CarContent> | string): car is SbStory<CarContent> =>
  typeof car === "object" && car?.content?.component === "car";

const cars = computed(() => {
  const picked = props.blok.cars ?? [];
  const labels = settings.value;
  // Picked cars that no longer exist stay as UUID strings and are skipped.
  const list =
    picked.length && labels
      ? picked.filter(isCarStory).map((car) => toCarListing(car, labels))
      : allCars.value;
  const limit = Number(props.blok.limit) || 0;
  return limit > 0 ? list.slice(0, limit) : list;
});

const cardLabels = computed(() => (settings.value ? carCardLabels(settings.value) : null));

const buttonLink = computed(() => resolveLink(props.blok.button_link));
</script>

<style lang="scss" scoped>
.btn-wrapper {
  display: flex;
  justify-content: center;
  padding-top: pxToRem(32);
}
</style>
