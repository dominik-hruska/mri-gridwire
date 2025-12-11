<template>
  <div>
    <div class="stack">
      <HeroSection class="pt-120" />

      <Projects />

      <Motto />

      <div>
        <div class="container mb-48">
          <h3 class="text-uppercase mb-8">Top offer</h3>
          <p class="color-dark-grey">
            Premium listings with verified history and quality documentation.
          </p>
        </div>

        <CarItems />
      </div>

      <div>
        <div class="container mb-48">
          <h3 class="text-uppercase">Verified MRI cars</h3>
        </div>

        <CarItems variant="showcase" :cars="showcaseCars" />
      </div>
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
