<template>
  <div class="pt-48 pb-120">
    <CarItems :limit="Infinity" />

    <NuxtLink to="/">Back to homepage</NuxtLink>
  </div>
</template>

<script lang="ts" setup>
import CarItems from "~/components/MarketPlace/CarItems.vue";
</script>
