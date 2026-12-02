<template>
  <div class="container">
    <div class="cards" :class="{ 'cards-showcase': isShowcase }">
      <article
        v-for="(card, index) in cards"
        :key="card.slug"
        v-reveal="(index % columns) * 0.15"
        class="card">
        <div>
          <img v-if="card.image" :src="card.image" :alt="card.alt" class="card-img" />

          <div class="p-24">
            <h4 class="mb-4 text-uppercase">{{ card.name }}</h4>
            <p v-if="card.subtitle" class="mb-16 text-uppercase color-dark-grey">
              {{ card.subtitle }}
            </p>

            <ul class="description color-dark-grey">
              <li v-for="(fact, factIndex) in card.facts" :key="factIndex">
                {{ fact }}
              </li>
            </ul>
          </div>
        </div>

        <div class="info-wrapper">
          <div class="p-24 price">
            <p>{{ card.price }}</p>
          </div>
          <NuxtLink
            class="detail py-24 px-48 text-uppercase"
            :to="`/motors/${card.slug}`">
            <h6>{{ detailLabel }}</h6>
          </NuxtLink>
        </div>
      </article>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from "vue";
import type { CarListing } from "~/types/car";

const CARD_IMAGE_WIDTH = 1200;

const props = withDefaults(
  defineProps<{
    cars: CarListing[];
    variant?: "default" | "showcase";
    detailLabel?: string;
  }>(),
  { variant: "default", detailLabel: "Detail" }
);

const isShowcase = computed(() => props.variant === "showcase");
// Cards in one row slide in one after another.
const columns = computed(() => (isShowcase.value ? 3 : 2));

const cards = computed(() =>
  props.cars.map((car) => {
    const stats = car.summaryStats.map((stat) => stat.value);
    const cover = car.photos[0];
    return {
      slug: car.slug,
      name: car.name,
      subtitle: car.subtitle,
      price: car.price,
      facts: stats.length ? stats : car.details.map((detail) => detail.value),
      image: cover ? photoUrl(cover, CARD_IMAGE_WIDTH) : "",
      alt: cover?.alt ?? `${car.name} photo`,
    };
  })
);
</script>

<style lang="scss" scoped>
.cards {
  display: grid;
  gap: space(32) space(8);

  @include media-up(md) {
    grid-template-columns: repeat(2, 1fr);
  }

  &.cards-showcase {
    @include media-up(lg) {
      grid-template-columns: repeat(3, 1fr);
    }
  }

  .card {
    display: inline-flex;
    justify-content: space-between;
    flex-direction: column;
    border: pxToRem(1) solid #cac8c5;

    .card-img {
      width: 100%;
    }

    .description {
      margin: 0;
      padding: 0;
      display: flex;
      flex-wrap: wrap;
      gap: space(4) space(16);
      list-style: none;
    }

    .info-wrapper {
      display: flex;
      justify-content: space-between;
      border-top: pxToRem(1) solid #cac8c5;

      .price {
        font-weight: $font-weight-semibold;
      }

      .detail {
        border-left: pxToRem(1) solid #cac8c5;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        position: relative;
        overflow: hidden;
        isolation: isolate;
        color: color(black);
        text-decoration: none;
        background: transparent;
        transition: color 0.2s ease, border-color 0.25s ease;

        &::before {
          content: "";
          position: absolute;
          inset: 0;
          background: color(dark-green);
          transform: scaleX(0);
          transform-origin: left;
          transition: transform 0.25s ease;
          z-index: -1;
        }

        &:hover,
        &:focus-visible {
          color: color(base);

          &::before {
            transform: scaleX(1);
          }
        }
      }
    }
  }
}
</style>
