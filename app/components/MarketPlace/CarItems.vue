<template>
  <div class="container">
    <h1 v-if="!isShowcase" class="text-uppercase">Verified MRI cars</h1>
    <h2 v-else class="text-uppercase">Editor's selection from the market</h2>

    <div class="cards" :class="{ 'cards-showcase': isShowcase }">
      <article v-for="car in displayedCars" :key="car.id" class="card">
        <img :src="car.image" :alt="`${car.name} photo`" class="card-img" />

        <div class="p-24">
          <h4 class="title">{{ car.name }}</h4>
          <p class="mb-16">{{ car.subtitle }}</p>

          <ul class="description">
            <li v-for="fact in car.facts" :key="fact">
              {{ fact }}
            </li>
          </ul>
        </div>

        <div class="info-wrapper">
          <div class="p-24 price">
            <p>{{ car.price }}</p>
          </div>
          <NuxtLink
            class="detail py-24 px-48 text-uppercase"
            :to="`/marketplace/${car.slug}`">
            Detail
          </NuxtLink>
        </div>
      </article>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from "vue";
import heroImage from "~/assets/images/bmw/DSC_1534.jpg";
import carData from "~/data/cars.json";
import type { CarCard, CarDefinition, CarImageKey } from "~/types/marketplace";

type Props = {
  variant?: "default" | "showcase";
  cars?: readonly string[];
};

const props = withDefaults(defineProps<Props>(), {
  variant: "default",
  cars: () => [] as readonly string[],
});

const imageMap: Record<CarImageKey, string> = {
  bmwM2: heroImage,
  porscheGt3Rs: heroImage,
  audiR8: heroImage,
  amgGtBlack: heroImage,
};

const allCars: CarCard[] = (carData as CarDefinition[]).map((car) => ({
  ...car,
  image: imageMap[car.imageKey] ?? heroImage,
}));

const carLookup = allCars.reduce<Record<string, CarCard>>((acc, car) => {
  acc[car.id] = car;
  return acc;
}, {});

const isShowcase = computed(() => props.variant === "showcase");

const displayedCars = computed(() => {
  if (!isShowcase.value) return allCars;

  const explicit = props.cars
    .map((id) => carLookup[id])
    .filter((car): car is CarCard => Boolean(car))
    .slice(0, 3);

  return explicit.length > 0 ? explicit : allCars.slice(0, 3);
});
</script>

<style lang="scss" scoped>
.cards {
  display: grid;
  gap: space(48) space(8);

  @include media-up(md) {
    grid-template-columns: repeat(2, 1fr);
  }

  &.cards-showcase {
    @include media-up(md) {
      grid-template-columns: repeat(3, 1fr);
    }
  }

  .card {
    border: pxToRem(1) solid #cac8c5;

    .card-img {
      width: 100%;
    }

    .title {
      color: $color-grey-darken;
      text-transform: uppercase;
    }

    .description {
      margin: 0;
      padding: 0;
      display: flex;
      flex-wrap: wrap;
      gap: space(24);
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
      }
    }
  }
}
</style>
