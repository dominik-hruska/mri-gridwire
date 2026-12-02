<template>
  <div class="pb-120">
    <div v-if="gridTiles.length" class="grid-gallery">
      <div
        v-for="(tile, index) in gridTiles"
        :key="tile.photoIndex"
        class="grid-gallery__tile"
        :class="{
          'grid-gallery__tile--hero': index === 0,
          'grid-gallery__tile--cta': index === gridTiles.length - 1,
        }"
        :aria-label="tileAriaLabel(tile.photoIndex, index)"
        role="button"
        tabindex="0"
        @click="openLightbox(tile.photoIndex)"
        @keydown.space.prevent
        @keyup.enter="openLightbox(tile.photoIndex)"
        @keyup.space="openLightbox(tile.photoIndex)">
        <img :src="tile.src" :alt="tile.alt" loading="lazy" />
        <div
          v-if="index === gridTiles.length - 1"
          class="grid-gallery__cta grid-gallery__cta--desktop">
          <Button outline>{{ viewAllLabel }}</Button>
        </div>
        <div v-if="index === 0" class="grid-gallery__cta grid-gallery__cta--mobile">
          <Button outline>{{ viewAllLabel }}</Button>
        </div>
      </div>
    </div>

    <p class="breadcrumbs container">
      <NuxtLink to="/">{{ labels.brand }}</NuxtLink>
      <span class="separator">></span>
      <NuxtLink to="/motors">{{ labels.motors }}</NuxtLink>
      <span class="separator">></span>
      <span>{{ listing.name }}</span>
    </p>

    <div class="wrapper container mb-120">
      <div>
        <div>
          <div class="mb-32">
            <div class="top-header mb-8">
              <h3 class="mb-0">{{ listing.name }}</h3>
              <h3 class="mb-0">{{ listing.price }}</h3>
            </div>

            <p v-if="listing.subtitle" class="text-uppercase color-dark-grey mb-32">
              {{ listing.subtitle }}
            </p>

            <p v-if="listing.location" class="color-dark-grey">{{ listing.location }}</p>
          </div>

          <div v-if="listing.summaryStats.length" class="listing-stats mb-32">
            <div v-for="stat in listing.summaryStats" :key="stat.label">
              <h5 class="mb-8 text-uppercase">{{ stat.value }}</h5>
              <p class="mb-0 color-dark-grey">{{ stat.label }}</p>
            </div>
          </div>

          <div v-if="listing.about" class="mb-32">
            <h5 class="text-uppercase">{{ labels.about }}</h5>
            <p class="color-dark-grey">{{ listing.about }}</p>
          </div>

          <div v-if="listing.details.length" class="car-details">
            <h5 class="text-uppercase">{{ labels.details }}</h5>

            <div
              v-for="(detail, index) in visibleDetails"
              :key="`${detail.label}-${index}`"
              class="desc">
              <p>{{ detail.label }}</p>
              <p class="value">{{ detail.value }}</p>
            </div>

            <button
              v-if="hasMoreDetails"
              type="button"
              class="details-toggle"
              :aria-expanded="showAllDetails"
              @click="toggleDetails">
              {{ detailToggleLabel }}
            </button>
          </div>
        </div>
      </div>

      <div class="sidebar">
        <Button black class="contact-seller-cta" @click="scrollToContactForm">
          {{ labels.contactSeller }}
        </Button>
      </div>
    </div>

    <ContactForm
      :listing-name="listing.name"
      :listing-slug="listing.slug"
      :labels="labels.form" />

    <template v-if="related.length">
      <div class="container mb-48">
        <h3 class="text-uppercase">{{ labels.related }}</h3>
      </div>
      <CarItems variant="showcase" :cars="related" :labels="labels.card" />
    </template>
  </div>
</template>

<script lang="ts" setup>
import { computed, onBeforeUnmount, onMounted, ref, shallowRef, watch } from "vue";
import type PhotoSwipeLightbox from "photoswipe/lightbox";
import type { PhotoSwipeEventsMap } from "photoswipe";
import "photoswipe/dist/photoswipe.css";
import "~/assets/scss/photoswipe-overrides.scss";

import Button from "~/components/Button.vue";
import CarItems from "~/components/Motors/CarItems.vue";
import ContactForm from "~/components/Motors/ContactForm.vue";
import type { CarDetailLabels, CarListing } from "~/types/car";

type GallerySlide = {
  src: string;
  thumb: string;
  width: number;
  height: number;
  alt: string;
};
type PswpSlide = PhotoSwipeEventsMap["slideInit"]["slide"];

const GRID_TILES = 5;
const VISIBLE_DETAILS = 4;
const LIGHTBOX_WIDTH = 2048;
const THUMB_WIDTH = 200;

const props = defineProps<{
  listing: CarListing;
  related: CarListing[];
  labels: CarDetailLabels;
}>();

const showAllDetails = ref(false);
const visibleDetails = computed(() =>
  showAllDetails.value
    ? props.listing.details
    : props.listing.details.slice(0, VISIBLE_DETAILS)
);
const hasMoreDetails = computed(() => props.listing.details.length > VISIBLE_DETAILS);
const detailToggleLabel = computed(() =>
  showAllDetails.value ? props.labels.lessDetails : props.labels.moreDetails
);

const toggleDetails = () => {
  showAllDetails.value = !showAllDetails.value;
};

const scrollToContactForm = () => {
  document
    .getElementById("contact-form")
    ?.scrollIntoView({ behavior: "smooth", block: "start" });
};

const gallerySlides = computed<GallerySlide[]>(() =>
  props.listing.photos.map((photo) => {
    const width = Math.min(photo.width, LIGHTBOX_WIDTH);
    return {
      src: photoUrl(photo, LIGHTBOX_WIDTH),
      thumb: photoUrl(photo, THUMB_WIDTH),
      width,
      height: Math.round((photo.height * width) / photo.width),
      alt: photo.alt,
    };
  })
);

// The first photos form the grid; tile i opens the lightbox at photo i.
const gridTiles = computed(() =>
  props.listing.photos.slice(0, GRID_TILES).map((photo, index) => ({
    photoIndex: index,
    src: photoUrl(photo, index === 0 ? 1600 : 800),
    alt: photo.alt,
  }))
);

const totalPhotos = computed(() => gallerySlides.value.length);
const viewAllLabel = computed(() =>
  props.labels.viewPhotos.replace("{count}", String(totalPhotos.value))
);

const lightbox = shallowRef<PhotoSwipeLightbox | null>(null);
let isUnmounted = false;

/**
 * Slides start with the size from the asset URL. Once the photo is loaded,
 * switch to its real size so e.g. portrait photos are not stretched.
 */
const fitSlideToPhoto = (slide: PswpSlide, relayout: boolean) => {
  const img = slide.content.element;
  if (!(img instanceof HTMLImageElement) || !img.naturalWidth) return;

  const { naturalWidth: width, naturalHeight: height } = img;
  if (slide.width === width && slide.height === height) return;

  Object.assign(slide.data, { width, height });
  slide.content.width = width;
  slide.content.height = height;
  slide.width = width;
  slide.height = height;
  if (relayout) slide.resize();
};

const registerThumbStrip = (instance: PhotoSwipeLightbox, slides: GallerySlide[]) => {
  instance.on("uiRegister", () => {
    const pswp = instance.pswp;
    if (!pswp?.ui) return;

    pswp.ui.registerElement({
      name: "thumb-strip",
      order: 9,
      isButton: false,
      appendTo: "root",
      className: "pswp__thumb-strip",
      onInit: (element, pswpInstance) => {
        const buttons: HTMLButtonElement[] = [];

        slides.forEach((slide, slideIndex) => {
          const button = document.createElement("button");
          button.type = "button";
          button.className = "pswp__thumb";
          button.setAttribute("aria-label", `Go to photo ${slideIndex + 1} of ${slides.length}`);
          const thumbImage = document.createElement("img");
          thumbImage.src = slide.thumb;
          thumbImage.alt = slide.alt;
          thumbImage.loading = "lazy";
          button.appendChild(thumbImage);

          button.addEventListener("click", () => pswpInstance.goTo(slideIndex));
          element.appendChild(button);
          buttons.push(button);
        });

        const highlightActive = () => {
          buttons.forEach((btn, btnIndex) => {
            btn.classList.toggle("is-active", btnIndex === pswpInstance.currIndex);
          });

          buttons[pswpInstance.currIndex]?.scrollIntoView({
            behavior: "smooth",
            block: "nearest",
            inline: "center",
          });
        };

        highlightActive();
        pswpInstance.on("change", highlightActive);
      },
    });
  });
};

const createLightbox = async () => {
  lightbox.value?.destroy();
  lightbox.value = null;

  const slides = gallerySlides.value;
  if (!slides.length) return;

  const { default: Lightbox } = await import("photoswipe/lightbox");
  if (isUnmounted) return;

  const instance = new Lightbox({
    dataSource: slides,
    loop: true,
    bgOpacity: 0.95,
    paddingFn: () => ({
      top: 40,
      bottom: 150,
      left: 32,
      right: 32,
    }),
    pswpModule: () => import("photoswipe"),
  });

  instance.on("slideInit", ({ slide }) => fitSlideToPhoto(slide, false));
  instance.on("loadComplete", ({ slide }) => fitSlideToPhoto(slide, true));
  registerThumbStrip(instance, slides);
  instance.init();
  lightbox.value = instance;
};

onMounted(createLightbox);

// Rebuild the gallery when the photos change (another car, live editing).
watch(gallerySlides, createLightbox);

const openLightbox = (startIndex = 0) => {
  lightbox.value?.loadAndOpen(startIndex);
};

const tileAriaLabel = (photoIndex: number, tileIndex: number) => {
  const base = `Open photo ${photoIndex + 1} of ${totalPhotos.value}`;
  const isCta = tileIndex === gridTiles.value.length - 1;
  return isCta ? `${viewAllLabel.value} (${base.toLowerCase()})` : base;
};

onBeforeUnmount(() => {
  isUnmounted = true;
  lightbox.value?.destroy();
  lightbox.value = null;
});
</script>

<style lang="scss" scoped>
.wrapper {
  display: grid;
  gap: space(48);

  @include media-up(lg) {
    grid-template-columns: minmax(0, 1fr) pxToRem(300);
  }

  .sidebar {
    display: flex;
    justify-content: center;

    @include media-up(lg) {
      justify-content: flex-end;
      position: sticky;
      align-self: start;
      top: space(120);
    }

    .contact-seller-cta {
      display: none;

      @include media-up(lg) {
        display: block;
      }
    }
  }
}

.top-header {
  display: flex;
  flex-direction: column;
  gap: space(8);

  @include media-up(md) {
    flex-direction: row;
    justify-content: space-between;
    align-items: flex-start;
  }
}

.listing-stats {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(pxToRem(140), 1fr));
  gap: space(16);
  border-top: pxToRem(1) solid color(base);
  border-bottom: pxToRem(1) solid color(base);
  padding-block: space(32);

  @include media-up(lg) {
    gap: space(24);
  }
}

.car-details {
  padding-top: space(32);
  border-top: pxToRem(1) solid color(base);

  .desc {
    display: grid;
    grid-template-columns: 1fr;
    gap: space(16);
    border-bottom: pxToRem(1) solid color(base);
    padding-bottom: space(8);
    margin-bottom: space(24);

    @include media-up(md) {
      grid-template-columns: pxToRem(200) 1fr;
      align-items: start;
    }

    .value {
      font-weight: $font-weight-medium;
    }
  }

  .details-toggle {
    padding: 0;
    border: 0;
    background: none;
    font-family: inherit;
    cursor: pointer;
    color: color(black);
    text-decoration: underline;
    font-size: pxToRem(12);

    &:hover,
    &:focus-visible {
      text-decoration: none;
    }
  }
}

.grid-gallery {
  display: grid;
  grid-template-columns: 1fr;
  gap: space(4);
  grid-auto-flow: dense;
  margin-bottom: space(8);

  @include media-up(md) {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    grid-auto-rows: pxToRem(240);
    gap: space(8);
  }

  @include media-up(lg) {
    grid-template-columns: repeat(4, minmax(0, 1fr));
    grid-auto-rows: pxToRem(320);
    margin-bottom: space(24);
  }

  &__tile {
    display: none;
    position: relative;
    padding: 0;
    border: none;
    overflow: hidden;
    cursor: pointer;
    background: color(primary);

    &:first-of-type {
      display: block;
    }

    &--hero {
      grid-column: span 1;
      grid-row: span 1;
      min-height: pxToRem(240);

      @include media-up(md) {
        grid-column: span 2;
        grid-row: span 2;
        min-height: pxToRem(260);
      }

      @include media-up(lg) {
        grid-row: span 2;
        min-height: auto;
      }
    }

    @include media-up(lg) {
      display: block;
    }

    img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      display: block;
      transition: transform 0.4s ease;
    }

    &:hover img,
    &:focus-visible img {
      transform: scale(1.03);
    }
  }

  &__cta {
    position: absolute;
    bottom: space(16);
    right: space(16);
    padding: 0;

    @include media-up(md) {
      bottom: space(32);
      right: space(32);
    }

    &--mobile {
      display: inline-flex;

      @include media-up(lg) {
        display: none;
      }
    }

    &--desktop {
      display: none;

      @include media-up(lg) {
        display: inline-flex;
      }
    }
  }
}

.breadcrumbs {
  text-transform: uppercase;
  font-size: pxToRem(14);
  letter-spacing: 0.08em;
  color: color(dark-grey);
  margin-bottom: space(24);

  a {
    &:hover,
    &:focus-visible {
      text-decoration: underline;
    }
  }

  .separator {
    margin: 0 space(4);
  }
}
</style>
