<template>
  <div class="container">
    <h1 class="text-uppercase">Verified MRI cars</h1>

    <div class="cards">
      <article v-for="car in cars" :key="car.id" class="card">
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
import heroImage from "~/assets/images/bmw/DSC_1534.jpg";
import carData from "~/data/cars.json";
import type { CarCard, CarDefinition, CarImageKey } from "~/types/marketplace";

const imageMap: Record<CarImageKey, string> = {
  bmwM2: heroImage,
  porscheGt3Rs: heroImage,
  audiR8: heroImage,
  amgGtBlack: heroImage,
};

const cars: CarCard[] = (carData as CarDefinition[]).map((car) => ({
  ...car,
  image: imageMap[car.imageKey] ?? heroImage,
}));
</script>

<style lang="scss" scoped>
.cards {
  display: grid;
  gap: space(48) space(8);

  @include media-up(md) {
    grid-template-columns: repeat(2, 1fr);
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
