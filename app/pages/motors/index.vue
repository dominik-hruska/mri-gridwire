<template>
  <div class="pt-48 pb-120">
    <div class="container mb-48">
      <h3 class="text-uppercase">Verified MRI cars</h3>

      <p class="color-dark-grey">
        Premium listings with verified history and quality documentation.
      </p>
    </div>

    <CarItems :limit="Infinity" />
  </div>
</template>

<script lang="ts" setup>
import CarItems from "~/components/Motors/CarItems.vue";

useSeoMeta({
  title: "Motors",
  description:
    "Beautiful cars that we'd love to buy and drive ourselves, found, listed and verified for you.",
});
</script>
