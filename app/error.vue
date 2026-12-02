<template>
  <div class="container error-page">
    <h3 class="text-uppercase">{{ title }}</h3>
    <a href="/" class="error-link" @click.prevent="goHome">{{ linkLabel }}</a>
  </div>
</template>

<script lang="ts" setup>
import { computed } from "vue";
import type { NuxtError } from "#app";

const props = defineProps<{ error: NuxtError }>();
const settings = useSettings();

const isNotFound = computed(() => props.error.statusCode === 404);
const title = computed(() =>
  isNotFound.value
    ? settings.value?.not_found_title || "Page not found."
    : "Something went wrong."
);
const linkLabel = computed(() => settings.value?.not_found_link || "Back to homepage");

useHead({ title: () => (isNotFound.value ? "Page not found" : "Error") });

const goHome = () => clearError({ redirect: "/" });
</script>

<style lang="scss" scoped>
.error-page {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: space(24);
  padding-block: space(120);
}

.error-link {
  text-decoration: underline;
}
</style>
