<template>
  <div>
    <div class="stack">
      <div>
        <HeroSection />
      </div>

      <CarItems />

      <!-- <Articles /> -->
      <MotorsportHero />
      <!-- <EventsList /> -->
      <Projects />

      <CarItems />
    </div>
  </div>
</template>

<script lang="ts" setup>
// import Articles from "~/components/Articles.vue";
import Projects from "~/components/Projects.vue";
import MotorsportHero from "~/components/MotorsportHero.vue";
// import EventsList from "~/components/EventsList.vue";
import HeroSection from "~/components/MarketPlace/HeroSection.vue";
import CarItems from "~/components/MarketPlace/CarItems.vue";
</script>
