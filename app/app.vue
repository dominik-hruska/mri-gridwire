<template>
  <div>
    <Navbar />

    <NuxtPage />

    <Footer />
  </div>
</template>

<script lang="ts" setup>
import Navbar from "~/components/Navbar.vue";

const SITE_NAME = "Gridwire";

useHead({
  htmlAttrs: { lang: "en" },
  titleTemplate: (title) =>
    title
      ? `${title} · ${SITE_NAME}`
      : `${SITE_NAME} – the ultimate driving and motorsport portal`,
});

useSeoMeta({
  description:
    "We are building the ultimate driving and motorsport portal. Meanwhile, browse beautiful cars found, listed and verified for you.",
  ogSiteName: SITE_NAME,
  ogType: "website",
});
</script>
