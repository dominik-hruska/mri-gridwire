<template>
  <div>
    <div class="stack">
      <div>
        <HeroSection :fade-target="mottoRef" />

        <!-- <Projects /> -->

        <div ref="mottoRef">
          <Motto />
        </div>
      </div>

      <div>
        <div class="container mb-48">
          <h3 class="text-uppercase mb-8">Top offers</h3>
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

        <div class="container btn-wrapper">
          <Button to="/motors">Show more MRI Cars</Button>
        </div>
      </div>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { ref } from "vue";
// import Projects from "~/components/Projects.vue";
import Motto from "~/components/Motto.vue";
import CarItems from "~/components/Motors/CarItems.vue";
import HeroSection from "~/components/HeroSection.vue";
import Button from "~/components/Button.vue";

const mottoRef = ref<HTMLElement | null>(null);

const showcaseCars = [
  "mercedes-amg-gt-black",
  "audi-r8-performance",
  "mercedes-amg-gt-black",
] as const;
</script>

<style lang="scss" scoped>
.btn-wrapper {
  display: flex;
  justify-content: center;
  padding-top: pxToRem(32);
}
</style>
