<template>
  <div class="pb-120">
    <div class="container">
      <div>grid-gallery</div>
      <div>
        <p>gridwire > marketplace > BMW M2</p>
      </div>
      <div>
        <div>
          <h2 class="mb-0">BMW M2</h2>
          <h2 class="mb-0">244 900 €</h2>
        </div>
        <p>V12 VANTAGE S *FULL CARBON*</p>
        <p>Prague, Czech Republic</p>
      </div>

      <div>
        <div>
          <h5>06/14</h5>
          <h5>YEAR</h5>
        </div>
        <div>
          <h5>36 900 km</h5>
          <h5>MILEAGE</h5>
        </div>
        <div>
          <h5>automatic</h5>
          <h5>gearbox</h5>
        </div>
        <div>
          <h5>3.591 ccm</h5>
          <h5>engine</h5>
        </div>
      </div>

      <div>
        <h5>About this car</h5>

        <p>
          Interested in this vehicle? Get in touch and we’ll provide full
          documentation including complete photo gallery and service history.
        </p>
      </div>

      <div>
        <h5>Car details</h5>

        <div>
          <p>Year</p>
          <p>2014</p>
        </div>
        <div>
          <p>Displacement</p>
          <p>2014</p>
        </div>
        <div>
          <p>Gearbox</p>
          <p>2014</p>
        </div>
        <div>
          <p>Fuel</p>
          <p>Petrol</p>
        </div>
      </div>

      <div><p>View full details</p></div>

      <div class="mb-120"></div>

      <p>
        Viewing car with slug: <strong>{{ route.params.slug }}</strong>
      </p>

      <NuxtLink to="/marketplace">Back to marketplace</NuxtLink>
    </div>

    <CarItems variant="showcase" :cars="showcaseCars" />
  </div>
</template>

<script lang="ts" setup>
import CarItems from "~/components/MarketPlace/CarItems.vue";

const showcaseCars = [
  "mercedes-amg-gt-black",
  "audi-r8-performance",
  "mercedes-amg-gt-black",
] as const;

const route = useRoute();
</script>
