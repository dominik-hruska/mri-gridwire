<template>
  <div class="footer">
    <div class="pb-160">
      <AnimatedBanner :text="marqueeText" />
    </div>

    <div class="container">
      <div class="contact-wrapper">
        <div class="contact">
          <div v-if="phone" class="wrapper-link mb-16">
            <h4 class="title-link">{{ phoneLabel }}</h4>
            <a :href="phoneHref" class="link">{{ phone }}</a>
          </div>

          <div v-if="email" class="wrapper-link mb-16">
            <h4 class="title-link">{{ emailLabel }}</h4>
            <a :href="`mailto:${email}`" class="link text-uppercase">{{ email }}</a>
          </div>

          <p class="mb-24">{{ contactNote }}</p>
        </div>

        <div class="nav">
          <nav class="text-uppercase">
            <ul>
              <li v-for="link in links" :key="link.to">
                <NuxtLink :to="link.to">{{ link.label }}</NuxtLink>
              </li>
            </ul>
          </nav>
        </div>
      </div>

      <h2 class="title" :aria-label="brand">
        <span
          v-for="(char, index) in titleLetters"
          :key="index"
          class="title__letter"
          aria-hidden="true">
          {{ char }}
        </span>
      </h2>
    </div>

    <hr />

    <div class="container footer-bottom">
      <span class="text-uppercase">&copy; {{ currentYear }} {{ brand }}</span>
      <button class="scroll-top" type="button" @click="scrollToTop">
        {{ backToTop }}
      </button>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { computed } from "vue";
import AnimatedBanner from "./AnimatedBanner.vue";
import type { SiteLink } from "~/types/site";

const props = defineProps<{
  brand: string;
  marqueeText: string;
  phoneLabel: string;
  phone: string;
  emailLabel: string;
  email: string;
  contactNote: string;
  links: SiteLink[];
  backToTop: string;
}>();

const currentYear = new Date().getFullYear();
const titleLetters = computed(() => Array.from(props.brand));
const phoneHref = computed(() => `tel:${props.phone.replace(/[^\d+]/g, "")}`);

const scrollToTop = () => {
  if (typeof window === "undefined") {
    return;
  }

  window.scrollTo({
    top: 0,
    behavior: "smooth",
  });
};
</script>

<style lang="scss" scoped>
.footer {
  background: color(base);

  .contact-wrapper {
    margin-bottom: space(64);

    @include media-up(xl) {
      display: flex;
      justify-content: space-between;
      margin-inline: space(120);
    }

    .contact {
      .wrapper-link {
        .title-link {
          text-transform: uppercase;
          margin-bottom: pxToRem(12);
        }

        .link {
          text-decoration: underline;
          font-size: space(24);
        }
      }
    }

    .nav {
      margin-bottom: space(64);

      @include media-up(xl) {
        margin-bottom: space(120);
      }

      nav {
        display: flex;
        gap: space(48);

        ul {
          padding: 0;

          li {
            list-style: none;
          }
        }
      }
    }
  }

  .title {
    text-transform: uppercase;
    margin: 0;
    padding-bottom: space(48);
    line-height: 1;
    font-family: $font-heading;
    display: flex;
    align-items: flex-end;
    justify-content: space-between;
    gap: space(4);
    font-size: clamp(pxToRem(28), 14vw, pxToRem(200));

    &__letter {
      flex: 1 1 auto;
      text-align: center;
      white-space: nowrap;

      &:first-child {
        text-align: left;
      }

      &:last-child {
        text-align: right;
      }
    }

    @include media-up(md) {
      gap: space(8);
      font-size: clamp(pxToRem(48), 10vw, pxToRem(220));
    }
  }

  hr {
    border: pxToRem(2) solid color(black);
  }

  .footer-bottom {
    display: flex;
    justify-content: space-between;
    padding: space(48) 0;
    font-weight: $font-weight-semibold;

    .scroll-top {
      all: unset;
      text-transform: uppercase;
      cursor: pointer;
      letter-spacing: 0.08em;

      &:focus-visible,
      &:hover {
        color: color(dark-grey);
      }
    }
  }
}
</style>
