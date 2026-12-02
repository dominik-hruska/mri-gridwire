<template>
  <HeroSection
    v-editable="blok"
    class="hero-block"
    :title="blok.title"
    :subtitle="blok.subtitle"
    :note="blok.note" />
</template>

<script lang="ts" setup>
import HeroSection from "~/components/HeroSection.vue";
import type { HeroBlok } from "~/types/storyblok";

defineProps<{ blok: HeroBlok }>();
</script>
