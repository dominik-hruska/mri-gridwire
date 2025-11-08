<template>
  <section class="hero">
    <img :src="heroImage" alt="" class="hero__image" />
  </section>
</template>

<script setup lang="ts">
import heroImage from "../../assets/images/bmw/DSC_1534.jpg";
</script>

<style scoped lang="scss">
.hero {
  position: relative;
  overflow: hidden;
  block-size: calc(100dvh - pxToRem(60));

  @supports not (height: 100dvh) {
    block-size: calc(100vh - pxToRem(60));
  }

  .hero__image {
    position: absolute;
    inset: 0;
    inline-size: 100%;
    block-size: 100%;
    object-fit: cover;
    object-position: center;
  }
}
</style>
