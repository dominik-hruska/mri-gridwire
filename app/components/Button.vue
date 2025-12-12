<template>
  <NuxtLink
    v-if="props.to"
    :to="props.to"
    :class="[
      'btn',
      {
        'btn--black': props.black,
        'btn--outline': props.outline,
      },
    ]"
    v-bind="$attrs">
    <span>
      <slot />
    </span>
    <span v-if="props.isIcon" class="ms-8">⏷</span>
  </NuxtLink>
  <button
    v-else
    type="button"
    :class="[
      'btn',
      {
        'btn--black': props.black,
        'btn--outline': props.outline,
      },
    ]"
    v-bind="$attrs">
    <span>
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
    black?: boolean;
    outline?: boolean;
  }>(),
  {
    to: undefined,
    isIcon: false,
    black: false,
    outline: false,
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
  padding: space(16) space(48);
  font-weight: $font-weight-medium;
  font-family: $font-body;
  border: pxToRem(1) solid #cac8c5;
  cursor: pointer;
  background: transparent;
  text-decoration: none;
  transition: color 0.2s ease, background-color 0.2s ease,
    border-color 0.2s ease;

  &:hover,
  &:focus-visible {
    background: color(black);
    color: color(base);
    border-color: color(black);
  }

  &.btn--black {
    background: color(black);
    color: color(base);
    border-color: color(black);

    &:hover,
    &:focus-visible {
      background: transparent;
      color: color(black);
      border-color: color(black);
    }
  }

  &.btn--outline {
    background: color(white);
    color: color(black);
    border-color: color(black);

    &:hover,
    &:focus-visible {
      background: color(base);
      border-color: color(black);
    }
  }
}
</style>
