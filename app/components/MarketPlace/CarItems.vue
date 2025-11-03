<template>
  <div class="container">
    <h1 class="text-uppercase">Verified MRI cars</h1>

    <div class="cards">
      <div class="card">
        <img :src="heroImage" alt="" class="card-img" />

        <div class="p-24">
          <h4 class="title">BMW M2</h4>
          <p class="mb-16">V12 VANTAGE S *FULL CARBON*</p>

          <div class="description">
            <p>05/21015</p>
            <p>54 700 km</p>
            <p>3.591 ccm</p>
            <p>Automatic</p>
          </div>
        </div>

        <div class="info-wrapper">
          <div class="p-24 price">
            <p>1 450 000 Kč s DPH</p>
          </div>
          <div class="py-24 px-48 detail">
            <a href="#">Detail</a>
          </div>
        </div>
      </div>
      <div class="card">
        <img :src="heroImage" alt="" class="card-img" />

        <div class="p-24">
          <h4 class="title">BMW M2</h4>
          <p class="mb-16">V12 VANTAGE S *FULL CARBON*</p>

          <div class="description">
            <p>05/21015</p>
            <p>54 700 km</p>
            <p>3.591 ccm</p>
            <p>Automatic</p>
          </div>
        </div>

        <div class="info-wrapper">
          <div class="p-24 price">
            <p>1 450 000 Kč s DPH</p>
          </div>
          <div class="py-24 px-48 detail">
            <a href="#">Detail</a>
          </div>
        </div>
      </div>
      <div class="card">
        <img :src="heroImage" alt="" class="card-img" />

        <div class="p-24">
          <h4 class="title">BMW M2</h4>
          <p class="mb-16">V12 VANTAGE S *FULL CARBON*</p>

          <div class="description">
            <p>05/21015</p>
            <p>54 700 km</p>
            <p>3.591 ccm</p>
            <p>Automatic</p>
          </div>
        </div>

        <div class="info-wrapper">
          <div class="p-24 price">
            <p>1 450 000 Kč s DPH</p>
          </div>
          <div class="py-24 px-48 detail">
            <a href="#">Detail</a>
          </div>
        </div>
      </div>
      <div class="card">
        <img :src="heroImage" alt="" class="card-img" />

        <div class="p-24">
          <h4 class="title">BMW M2</h4>
          <p class="mb-16">V12 VANTAGE S *FULL CARBON*</p>

          <div class="description">
            <p>05/21015</p>
            <p>54 700 km</p>
            <p>3.591 ccm</p>
            <p>Automatic</p>
          </div>
        </div>

        <div class="info-wrapper">
          <div class="p-24 price">
            <p>1 450 000 Kč s DPH</p>
          </div>
          <div class="py-24 px-48 detail">
            <a href="#">Detail</a>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import heroImage from "../../assets/images/bwm/DSC_1534.jpg";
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
      display: flex;
      gap: space(24);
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
