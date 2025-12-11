<template>
  <div>
    <div class="stack">
      <HeroSection class="pt-120" />

      <Projects />

      <Motto />

      <CarItems />

      <CarItems variant="showcase" :cars="showcaseCars" />
    </div>
  </div>
</template>

<script lang="ts" setup>
import Projects from "~/components/Projects.vue";
import Motto from "~/components/Motto.vue";
import CarItems from "~/components/Motors/CarItems.vue";
import HeroSection from "~/components/HeroSection.vue";

const showcaseCars = [
  "mercedes-amg-gt-black",
  "audi-r8-performance",
  "mercedes-amg-gt-black",
] as const;
</script>
