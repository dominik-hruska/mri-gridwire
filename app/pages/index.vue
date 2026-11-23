<template>
  <div>
    <div class="stack">
      <div>
        <HeroSection :fade-target="mottoRef" />

        <div ref="mottoRef">
          <Motto />
        </div>
      </div>

      <div>
        <div class="container mb-48">
          <h3 class="text-uppercase mb-8">Gridwire Motors</h3>
          <p class="color-dark-grey">
            Beautiful cars that we'd love to buy and drive ourselves, found,
            listed and verified for you. From the ultimate peacocking garage
            queens to cars that you can really use as beaters, but were deeply
            loved and have a genuine soul.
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
import Motto from "~/components/Motto.vue";
import CarItems from "~/components/Motors/CarItems.vue";
import HeroSection from "~/components/HeroSection.vue";
import Button from "~/components/Button.vue";

const mottoRef = ref<HTMLElement | null>(null);

// The section above shows the first two listings, so pick different cars here.
const showcaseCars = [
  "porsche-9921-turboswhite",
  "porsche-9912-turbo",
  "porsche-9911-turbos",
] as const;
</script>

<style lang="scss" scoped>
.btn-wrapper {
  display: flex;
  justify-content: center;
  padding-top: pxToRem(32);
}
</style>
