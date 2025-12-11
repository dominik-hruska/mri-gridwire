<template>
  <button type="button">
    <slot />
    <span v-if="props.isIcon" class="ms-8">⏷</span>
  </button>
</template>

<script lang="ts" setup>
const props = withDefaults(
  defineProps<{
    isIcon?: boolean;
  }>(),
  {
    isIcon: false,
  }
);
</script>

<style lang="scss" scoped>
button {
  color: color(primary);
  padding: pxToRem(6) space(16);
  font-weight: $font-weight-medium;
  font-family: $font-body;
  border-radius: 4px;
  border: pxToRem(1) solid #dad6cf;
  cursor: pointer;
  background: transparent;
}
</style>
