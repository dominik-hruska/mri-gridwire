<template>
  <div class="container">
    <div class="cards" :class="{ 'cards-showcase': isShowcase }">
      <article
        v-for="(card, index) in cards"
        :key="card.slug"
        v-reveal="(index % columns) * 0.15"
        class="card">
        <CarCardGallery
          v-if="card.photos.length"
          :photos="card.photos"
          :more="card.more"
          :to="card.to"
          :sizes="sizes"
          :eager="index < columns" />

        <div class="card-body">
          <div class="p-24">
            <h4 class="mb-4 text-uppercase">
              <NuxtLink class="card-link" :to="card.to">{{ card.name }}</NuxtLink>
            </h4>
            <p v-if="card.subtitle" class="mb-16 text-uppercase color-dark-grey">
              {{ card.subtitle }}
            </p>

            <ul class="description color-dark-grey">
              <li v-for="(fact, factIndex) in card.facts" :key="factIndex">
                {{ fact }}
              </li>
            </ul>
          </div>

          <div class="info-wrapper">
            <div class="p-24 price">
              <p>{{ card.price }}</p>
            </div>
            <!-- Visual only: the car name is the link for the whole card body. -->
            <div class="detail py-24 px-48 text-uppercase" aria-hidden="true">
              <h6>{{ labels.detail }}</h6>
            </div>
          </div>
        </div>
      </article>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from "vue";
import CarCardGallery from "~/components/Motors/CarCardGallery.vue";
import type { CarCardLabels, CarListing } from "~/types/car";

const props = withDefaults(
  defineProps<{
    cars: CarListing[];
    labels: CarCardLabels;
    variant?: "default" | "showcase";
  }>(),
  { variant: "default" }
);

const isShowcase = computed(() => props.variant === "showcase");
// Cards in one row slide in one after another.
const columns = computed(() => (isShowcase.value ? 3 : 2));
// Card width per breakpoint (the grid below).
const sizes = computed(() =>
  isShowcase.value
    ? "(min-width: 64rem) 33vw, (min-width: 48rem) 50vw, 100vw"
    : "(min-width: 48rem) 50vw, 100vw"
);

const cards = computed(() =>
  props.cars.map((car) => {
    const stats = car.summaryStats.map((stat) => stat.value);
    const gallery = cardGallery(car.photos);
    return {
      slug: car.slug,
      to: `/motors/${car.slug}`,
      name: car.name,
      subtitle: car.subtitle,
      price: car.price,
      facts: stats.length ? stats : car.details.map((detail) => detail.value),
      photos: gallery.photos,
      more: gallery.more && {
        photo: gallery.more.photo,
        label: morePhotosText(props.labels, car.photos.length, gallery.more.remaining),
      },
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
    flex-direction: column;
    border: pxToRem(1) solid color(light-grey);

    // Shows the gallery arrows and dots (see CarCardGallery).
    &:hover,
    &:focus-within {
      --gallery-controls: 1;
    }

    .card-body {
      position: relative;
      display: flex;
      flex: 1;
      flex-direction: column;
      justify-content: space-between;
    }

    // Stretched over the card body, so the text, the price and "Detail"
    // all lead to the car.
    .card-link {
      &::after {
        content: "";
        position: absolute;
        inset: 0;
        z-index: 1;
      }

      &:focus-visible {
        outline: none;

        &::after {
          outline: pxToRem(2) solid color(dark-green);
          outline-offset: pxToRem(-2);
        }
      }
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
      border-top: pxToRem(1) solid color(light-grey);

      .price {
        font-weight: $font-weight-semibold;
      }

      .detail {
        border-left: pxToRem(1) solid color(light-grey);
        display: inline-flex;
        align-items: center;
        justify-content: center;
        position: relative;
        overflow: hidden;
        isolation: isolate;
        color: color(black);
        transition: color 0.2s ease;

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
      }
    }

    // The whole card is clickable, so "Detail" lights up with it.
    @media (hover: hover) {
      &:hover .detail {
        color: color(base);

        &::before {
          transform: scaleX(1);
        }
      }
    }
  }
}
</style>
