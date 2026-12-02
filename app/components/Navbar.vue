<template>
  <div class="nav-bar" :class="{ 'nav-hidden': isHidden }">
    <nav class="container">
      <div class="item-border">
        <NuxtLink to="/">
          <h4 class="text-uppercase">
            {{ brand }}
            <span class="trademark">®</span>
          </h4>
        </NuxtLink>
      </div>

      <ul>
        <li v-for="link in links" :key="link.to">
          <span class="circle--outline" />
          <NuxtLink :to="link.to"><h4>{{ link.label }}</h4></NuxtLink>
        </li>
      </ul>

      <div class="item-border-last">
        <button
          class="menu-toggle"
          type="button"
          :aria-expanded="isMobileOpen"
          @click="toggleMobile">
          <span />
          <span />
        </button>
      </div>
    </nav>

    <transition name="fade">
      <div v-if="isMobileOpen" class="mobile-nav">
        <NuxtLink
          v-for="link in links"
          :key="link.to"
          :to="link.to"
          class="mobile-link"
          @click="closeMobile">
          {{ link.label }}
        </NuxtLink>
      </div>
    </transition>
  </div>
</template>

<script setup lang="ts">
import { onMounted, onUnmounted, ref } from "vue";
import type { SiteLink } from "~/types/site";

defineProps<{ brand: string; links: SiteLink[] }>();

const isHidden = ref(false);
const isMobileOpen = ref(false);
const lastScroll = ref(0);

const toggleMobile = () => {
  isMobileOpen.value = !isMobileOpen.value;
  document.body.style.overflow = isMobileOpen.value ? "hidden" : "";
};

const closeMobile = () => {
  isMobileOpen.value = false;
  document.body.style.overflow = "";
};

const handleScroll = () => {
  const current = window.scrollY || document.documentElement.scrollTop;
  if (current <= 0) {
    isHidden.value = false;
    lastScroll.value = 0;
    return;
  }

  if (current > lastScroll.value && current > 100) {
    isHidden.value = true;
  } else {
    isHidden.value = false;
  }

  lastScroll.value = current;
};

onMounted(() => {
  window.addEventListener("scroll", handleScroll, { passive: true });
});

onUnmounted(() => {
  window.removeEventListener("scroll", handleScroll);
  document.body.style.overflow = "";
});
</script>

<style lang="scss" scoped>
.nav-bar {
  position: sticky;
  top: 0;
  z-index: 20;
  color: color(black);
  border-bottom: pxToRem(1) solid color(black);
  background: color(primary);
  transition: transform 0.3s ease;

  &.nav-hidden {
    transform: translateY(-100%);
  }

  nav {
    display: flex;
    justify-content: space-between;
    align-items: center;
    height: pxToRem(60);

    h4 {
      margin: 0;

      .trademark {
        font-family: $font-body;
        font-size: space(24);
      }
    }

    .item-border {
      height: 100%;
      display: flex;
      padding-right: space(32);
      align-items: center;

      @include media-up(sm) {
        border-right: pxToRem(1) solid color(black);
      }
    }

    .item-border-last {
      border-left: pxToRem(1) solid color(black);
      height: 100%;
      display: flex;
      padding-left: space(32);
      align-items: center;

      @include media-up(sm) {
        display: none;
      }
    }

    .menu-toggle {
      all: unset;
      display: inline-flex;
      flex-direction: column;
      justify-content: center;
      gap: pxToRem(6);
      cursor: pointer;
      width: pxToRem(32);
      height: pxToRem(24);

      span {
        display: block;
        height: pxToRem(2);
        width: 100%;
        background: color(black);
        transition: transform 0.25s ease, opacity 0.2s ease,
          background-color 0.25s ease;
      }

      &[aria-expanded="true"] span:first-child {
        transform: translateY(4px) rotate(45deg);
        background: color(black);
      }

      &[aria-expanded="true"] span:last-child {
        transform: translateY(-4px) rotate(-45deg);
        background: color(black);
      }
    }

    ul {
      padding: 0;
      margin: 0;
      align-items: center;
      gap: space(64);
      display: none;
      height: 100%;
      padding-left: space(32);
      border-left: pxToRem(1) solid color(black);

      @include media-up(sm) {
        display: flex;
      }

      li {
        list-style: none;
        text-transform: uppercase;
        display: flex;
        align-items: center;

        .circle--outline {
          width: pxToRem(6);
          height: pxToRem(6);
          border: pxToRem(1) solid color(black);
          background-color: transparent;
          border-radius: 50%;
          display: inline-block;
          margin-right: space(8);
          transition: background-color 0.2s ease;
        }

        &:hover .circle--outline {
          background-color: color(black);
        }
      }
    }
  }
}

.mobile-nav {
  display: block;
  position: fixed;
  inset: pxToRem(60) 0 0 0;
  background: color(primary);
  border-top: pxToRem(1) solid color(black);
  padding: space(32);
  z-index: 15;

  @include media-up(sm) {
    display: none;
  }

  .mobile-link {
    display: inline-flex;
    align-items: center;
    gap: space(8);
    text-transform: uppercase;
    color: color(black);
    text-decoration: none;
    font-weight: $font-weight-semibold;
  }
}

.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.2s ease;
}
.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>
