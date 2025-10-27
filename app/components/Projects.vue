<template>
  <div class="container">
    <h2 class="h1">MRI projects</h2>

    <div class="projects">
      <div class="project p1">
        <h6>Turbo Cup</h6>
        <p>Exclusive series of Porsche 911 Turbo races across Europe</p>
      </div>
      <div class="project p2">
        <h6>Driving Academy</h6>
        <p>Training programs and outings with top drivers.</p>
      </div>
      <div class="project p3">
        <h6>Trackdays & Car Rentals</h6>
        <p>Our own track days and special cars for rent</p>
      </div>
      <div class="project p4">
        <h6>Community & Merch</h6>
        <p>Premium services for the community: from car storage to tuning</p>
      </div>
    </div>
  </div>
</template>

<style lang="scss" scoped>
h2 {
  color: $color-primary;
  text-transform: uppercase;
}

.projects {
  display: grid;
  gap: pxToRem(14);

  .project {
    padding: space(24);
    background: $color-primary;
    color: $color-base;

    &.p2 {
      background: $color-black;
    }

    &.p3 {
      background: $color-grey-darken;
    }

    &.p4 {
      background: #dad6cf;
      color: $color-grey-darken;
    }

    h6 {
      margin-bottom: space(16);
    }

    @include media-up(lg) {
      padding: space(24) space(48);
    }
  }

  @include media-up(lg) {
    grid-template-columns: repeat(2, 1fr);
  }
  @include media-up(xl) {
    grid-template-columns: repeat(3, 1fr);
  }
}
</style>
