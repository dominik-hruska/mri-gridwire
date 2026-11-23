<template>
  <div class="container">
    <div class="cards" :class="{ 'cards-showcase': isShowcase }">
      <article
        v-for="(car, index) in displayedCars"
        :key="car.id"
        v-reveal="(index % columns) * 0.15"
        class="card">
        <div>
          <img
            v-if="car.image"
            :src="car.image"
            :alt="`${car.name} photo`"
            class="card-img" />

          <div class="p-24">
            <h4 class="mb-4 text-uppercase">{{ car.name }}</h4>
            <p class="mb-16 text-uppercase color-dark-grey">
              {{ car.subtitle }}
            </p>

            <ul class="description color-dark-grey">
              <li v-for="fact in car.facts" :key="fact">
                {{ fact }}
              </li>
            </ul>
          </div>
        </div>

        <div class="info-wrapper">
          <div class="p-24 price">
            <p>{{ car.price }}</p>
          </div>
          <NuxtLink
            class="detail py-24 px-48 text-uppercase"
            :to="`/motors/${car.slug}`">
            <h6>Detail</h6>
          </NuxtLink>
        </div>
      </article>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from "vue";
import type { CarListing } from "~/types/motors";
import {
  carListings,
  findCarListing,
  getListingCover,
} from "~/utils/carListings";

type Props = {
  variant?: "default" | "showcase";
  /** Slugs of the cars to show; without it the first cars are shown. */
  cars?: readonly string[];
  limit?: number;
};

interface CarCard {
  id: string;
  slug: string;
  name: string;
  subtitle: string;
  price: string;
  facts: string[];
  image: string;
}

const props = withDefaults(defineProps<Props>(), {
  variant: "default",
  cars: undefined,
  limit: undefined,
});

const collectFacts = (listing: CarListing) => {
  const stats = listing.summaryStats.map((stat) => stat.value).filter(Boolean);
  if (stats.length) return stats;

  return listing.details.map((detail) => detail.value).filter(Boolean);
};

const toCarCard = (listing: CarListing): CarCard => ({
  id: listing.slug,
  slug: listing.slug,
  name: listing.name,
  subtitle: listing.subtitle,
  price: listing.price,
  facts: collectFacts(listing),
  image: getListingCover(listing),
});

const isShowcase = computed(() => props.variant === "showcase");

const displayedCars = computed(() => {
  const limit = props.limit ?? (isShowcase.value ? 3 : 2);

  if (!props.cars) return carListings.slice(0, limit).map(toCarCard);

  return props.cars
    .map((slug) => {
      const listing = findCarListing(slug);
      if (!listing && import.meta.dev) {
        console.warn(`[motors] Unknown car slug "${slug}"`);
      }
      return listing;
    })
    .filter((listing): listing is CarListing => Boolean(listing))
    .slice(0, limit)
    .map(toCarCard);
});

// Cards in one row slide in one after another.
const columns = computed(() => (isShowcase.value ? 3 : 2));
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
