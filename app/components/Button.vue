<template>
  <NuxtLink v-if="props.to" :to="props.to" class="btn" v-bind="$attrs">
    <span class="btn__label">
      <slot />
    </span>
    <span v-if="props.isIcon" class="ms-8">⏷</span>
  </NuxtLink>
  <button v-else type="button" class="btn" v-bind="$attrs">
    <span class="btn__label">
      <slot />
    </span>
    <span v-if="props.isIcon" class="ms-8">⏷</span>
  </button>
</template>

<script lang="ts" setup>
const props = withDefaults(
  defineProps<{
    to?: string;
    isIcon?: boolean;
  }>(),
  {
    to: undefined,
    isIcon: false,
  }
);
</script>

<style lang="scss" scoped>
.btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: space(8);
  color: color(black);
  padding: pxToRem(6) space(16);
  font-weight: $font-weight-medium;
  font-family: $font-body;
  border-radius: 4px;
  border: pxToRem(1) solid #dad6cf;
  cursor: pointer;
  background: transparent;
  text-decoration: none;
}
</style>
