<template>
  <div class="footer">
    <div class="pb-160">
      <AnimatedBanner />
    </div>

    <div class="container">
      <div class="contact-wrapper">
        <div class="contact">
          <div class="wrapper-link mb-16">
            <h4 class="title-link">Phone</h4>
            <a href="#" class="link">+420 630 777 777</a>
          </div>

          <div class="wrapper-link mb-16">
            <h4 class="title-link">E-mail</h4>
            <a href="#" class="link text-uppercase">gridwire@gridwire.com</a>
          </div>

          <p class="mb-24">Got a question? Contact us here.</p>
        </div>

        <div class="nav">
          <nav class="text-uppercase">
            <ul>
              <h6>Title</h6>
              <li><a href="#">News</a></li>
              <li><a href="#">Events</a></li>
              <li><a href="#">Hubs</a></li>
            </ul>
            <ul>
              <h6>Title</h6>
              <li><a href="#">Marketplace</a></li>
              <li><a href="#">Terms</a></li>
              <li><a href="#">Policy</a></li>
            </ul>
          </nav>
        </div>
      </div>

      <h2 class="title" aria-label="Gridwire">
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
      <span class="text-uppercase">&copy; {{ currentYear }} Gridwire</span>
      <button class="scroll-top" type="button" @click="scrollToTop">
        back to top
      </button>
    </div>
  </div>
</template>

<script lang="ts" setup>
import AnimatedBanner from "./AnimatedBanner.vue";

const currentYear = new Date().getFullYear();
const titleLetters = Array.from("GRIDWIRE");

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
        color: color(grey-darken);
      }
    }
  }
}
</style>
