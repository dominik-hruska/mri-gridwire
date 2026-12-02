<template>
  <Motto
    v-editable="blok"
    :text="blok.text"
    :heading="blok.heading"
    :heading-size="blok.heading_size === 'large' ? 'large' : 'medium'" />
</template>

<script lang="ts" setup>
import Motto from "~/components/Motto.vue";
import type { IntroBlok } from "~/types/storyblok";

defineProps<{ blok: IntroBlok }>();
</script>
