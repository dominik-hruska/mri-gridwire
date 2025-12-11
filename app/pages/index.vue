<template>
  <div>
    <div class="stack">
      <div>
        <!-- <HeroSection /> -->
      </div>

      <Projects />

      <MotorsportHero />

      <CarItems />

      <!-- <Articles /> -->

      <!-- <EventsList /> -->

      <CarItems variant="showcase" :cars="showcaseCars" />
    </div>
  </div>
</template>

<script lang="ts" setup>
// import Articles from "~/components/Articles.vue";
import Projects from "~/components/Projects.vue";
import MotorsportHero from "~/components/MotorsportHero.vue";
// import EventsList from "~/components/EventsList.vue";
// import HeroSection from "~/components/MarketPlace/HeroSection.vue";
import CarItems from "~/components/MarketPlace/CarItems.vue";

const showcaseCars = [
  "mercedes-amg-gt-black",
  "audi-r8-performance",
  "mercedes-amg-gt-black",
] as const;
</script>
