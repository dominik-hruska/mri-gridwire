<template>
  <div class="nav-bar">
    <nav class="container">
      <div class="item-border">
        <nuxt-link to="/"
          ><h4>
            GRIDWIRE
            <span class="trademark">®</span>
          </h4>
        </nuxt-link>
      </div>

      <ul>
        <li>
          <span class="circle--outline" />
          <nuxt-link to="/motors"><h4>MRI Motors</h4></nuxt-link>
        </li>
        <!-- <li>
          <span class="circle--outline" />
          <h4>MRI Projects</h4>
        </li> -->
      </ul>
      <div class="item-border-last">
        <span>-</span>
        <span>-</span>
      </div>
    </nav>
  </div>
</template>

<style lang="scss" scoped>
.nav-bar {
  color: color(black);
  border-bottom: pxToRem(1) solid color(black);

  nav {
    display: flex;
    justify-content: space-between;
    align-items: center;
    height: pxToRem(60);

    h4 {
      margin: 0;

      .trademark {
        font-family: $font-body;
        font-size: space(24);
      }
    }

    .item-border {
      height: 100%;
      display: flex;
      padding-right: space(32);
      align-items: center;

      @include media-up(lg) {
        border-right: pxToRem(1) solid color(black);
      }
    }

    .item-border-last {
      border-left: pxToRem(1) solid color(black);
      height: 100%;
      display: flex;
      padding-left: space(32);
      align-items: center;

      @include media-up(lg) {
        display: none;
      }
    }

    ul {
      padding: 0;
      margin: 0;
      align-items: center;
      gap: space(64);
      display: none;
      height: 100%;
      padding-left: space(32);
      border-left: pxToRem(1) solid color(black);

      @include media-up(lg) {
        display: flex;
      }

      li {
        list-style: none;
        text-transform: uppercase;
        display: flex;
        align-items: center;

        .circle--outline {
          width: pxToRem(6);
          height: pxToRem(6);
          border: pxToRem(1) solid color(black);
          background-color: transparent;
          border-radius: 50%;
          display: inline-block;
          margin-right: space(8);
          transition: background-color 0.2s ease;
        }

        &:hover .circle--outline {
          background-color: color(black);
        }
      }
    }
  }
}
</style>
