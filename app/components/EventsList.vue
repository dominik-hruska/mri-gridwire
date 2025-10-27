<template>
  <div>
    <h2 class="container">What's happening this month</h2>

    <div class="container mb-32">
      <div class="filter-title text-uppercase mb-16">
        <h6>filters +</h6>
        <h6>sort by +</h6>
      </div>

      <div class="filters">
        <div class="filters-btns">
          <Button @click="console.warn('hello')" is-icon>Type</Button>
          <Button @click="console.warn('hello')" is-icon>Series</Button>
          <Button @click="console.warn('hello')" is-icon>Country</Button>
        </div>
        <p>Latest added /</p>
      </div>
    </div>

    <div class="events mb-24">
      <a href="/">
        <div class="info container">
          <p>September 23–24</p>
          <p>Brands Hatch</p>
          <p>United Kingdom</p>
          <p>Details</p>
        </div>
      </a>
      <a href="/">
        <div class="info container">
          <p>September 28–29</p>
          <p>Nürburgring</p>
          <p>Germany</p>
          <p>Details</p>
        </div>
      </a>
      <a href="/">
        <div class="info container">
          <p>September 28–29</p>
          <p>Nürburgring</p>
          <p>Germany</p>
          <p>Details</p>
        </div>
      </a>
      <a href="/">
        <div class="info container">
          <p>September 28–29</p>
          <p>Nürburgring</p>
          <p>Germany</p>
          <p>Details</p>
        </div>
      </a>
      <a href="/" class="last-event">
        <div class="info container">
          <p>September 29–31</p>
          <p>Okayama International Circuit</p>
          <p>Japan</p>
          <p>Details</p>
        </div>
      </a>
    </div>

    <div class="container more-events">
      <Button @click="console.warn('hello')">More events</Button>
    </div>
  </div>
</template>

<script lang="ts" setup>
import Button from "./Button.vue";
</script>

<style lang="scss" scoped>
h2 {
  text-transform: uppercase;
  color: $color-primary;
}

.filter-title,
.filters {
  display: flex;
  justify-content: space-between;
}

.filters-btns {
  display: flex;
  gap: space(16);
}

.events {
  display: grid;
  color: $color-primary;

  a {
    padding: pxToRem(12) 0;
    border-top: 1px solid $color-primary;

    &.last-event {
      border-bottom: 1px solid $color-primary;
    }
  }

  .info {
    display: grid;
    grid-template-columns: 0.8fr 1.6fr 1fr auto;
    align-items: center;
    column-gap: 16px;

    p:last-child {
      justify-self: end;
    }
  }
}

.more-events {
  display: flex;
  justify-content: center;
}
</style>
