<template>
  <div class="nav-bar">
    <nav class="container">
      <div class="item-border">
        <nuxt-link to="/"><h4>GRIDWIRE</h4></nuxt-link>
      </div>

      <ul>
        <li>
          <span class="circle--outline" />
          <h4>News</h4>
        </li>
        <li>
          <span class="circle--outline" />
          <h4>Events</h4>
        </li>
        <li>
          <span class="circle--outline" />
          <h4>Hubs</h4>
        </li>
        <li>
          <span class="circle--outline" />
          <h4>Marketplace</h4>
        </li>
        <li>
          <span class="circle--outline" />
          <h4>MRI Projects</h4>
        </li>
      </ul>
      <div class="item-border-last">menu</div>
    </nav>
  </div>
</template>

<style lang="scss" scoped>
.nav-bar {
  background: $color-primary;
  color: $color-base;
  border-bottom: pxToRem(1) solid $color-base;

  nav {
    display: flex;
    justify-content: space-between;
    align-items: center;
    height: 60px;

    h4 {
      margin: 0;
    }

    .item-border {
      border-right: pxToRem(1) solid $color-base;
      height: 100%;
      display: flex;
      padding-right: space(32);
      align-items: center;
    }

    .item-border-last {
      border-left: pxToRem(1) solid $color-base;
      height: 100%;
      display: flex;
      padding-left: space(32);
      align-items: center;
    }

    ul {
      padding: 0;
      margin: 0;
      display: flex;
      align-items: center;
      gap: space(120);

      li {
        list-style: none;
        text-transform: uppercase;
        display: flex;
        align-items: center;

        .circle--outline {
          width: pxToRem(6);
          height: pxToRem(6);
          border: pxToRem(1) solid $color-base;
          background-color: transparent;
          border-radius: 50%;
          display: inline-block;
          margin-right: space(8);
          transition: background-color 0.2s ease;
        }

        &:hover .circle--outline {
          background-color: $color-base;
        }
      }
    }
  }
}
</style>
