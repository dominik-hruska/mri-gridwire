<template>
  <div v-if="listing" class="pb-120">
    <div v-if="gridGalleryTiles.length" class="grid-gallery">
      <div
        v-for="(tile, index) in gridGalleryTiles"
        :key="tile.lightboxIndex"
        class="grid-gallery__tile"
        :class="{
          'grid-gallery__tile--hero': index === 0,
          'grid-gallery__tile--cta': index === gridGalleryTiles.length - 1,
        }"
        :aria-label="tileAriaLabel(tile, index)"
        role="button"
        tabindex="0"
        @click="openLightbox(tile.lightboxIndex)"
        @keyup.enter="openLightbox(tile.lightboxIndex)"
        @keyup.space.prevent="openLightbox(tile.lightboxIndex)">
        <img :src="tile.src" :alt="tile.alt" loading="lazy" />
        <div
          v-if="index === gridGalleryTiles.length - 1"
          class="grid-gallery__cta grid-gallery__cta--desktop">
          <Button outline>{{ viewAllLabel }}</Button>
        </div>
        <div
          v-if="index === 0"
          class="grid-gallery__cta grid-gallery__cta--mobile">
          <Button outline>{{ viewAllLabel }}</Button>
        </div>
      </div>
    </div>

    <p class="breadcrumbs container">
      <NuxtLink to="/">gridwire</NuxtLink>
      <span class="separator">></span>
      <NuxtLink to="/motors">motors</NuxtLink>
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

            <p class="text-uppercase color-dark-grey mb-32">
              {{ listing.subtitle }}
            </p>

            <p class="color-dark-grey">{{ listing.location }}</p>
          </div>

          <div v-if="summaryStats.length" class="listing-stats mb-32">
            <div v-for="stat in summaryStats" :key="stat.label">
              <h5 class="mb-8 text-uppercase">{{ stat.value }}</h5>
              <p class="mb-0 color-dark-grey">{{ stat.label }}</p>
            </div>
          </div>

          <div class="mb-32">
            <h5 class="text-uppercase">About this car</h5>
            <p class="color-dark-grey">{{ listing.about }}</p>
          </div>

          <div v-if="detailStats.length" class="car-details">
            <h5 class="text-uppercase">Car details</h5>

            <div
              v-for="detail in visibleDetails"
              :key="detail.label"
              class="desc">
              <p>{{ detail.label }}</p>
              <p class="value">{{ detail.value }}</p>
            </div>

            <span
              v-if="hasMoreDetails"
              class="details-toggle"
              role="button"
              tabindex="0"
              @click="toggleDetails"
              @keyup.enter="toggleDetails">
              {{ detailToggleLabel }}
            </span>
          </div>
        </div>
      </div>

      <div class="sidebar">
        <Button black class="contact-seller-cta" @click="scrollToContactForm">
          contact seller
        </Button>
      </div>
    </div>

    <ContactForm :listing-name="listing.name" :listing-slug="listing.slug" />

    <div class="container mb-48">
      <h3 class="text-uppercase">You may also like</h3>
    </div>
    <CarItems variant="showcase" :cars="relatedCars" />
  </div>

  <div v-else class="pb-120 container">
    <p>Vehicle not found.</p>
    <NuxtLink to="/motors">Back to motors</NuxtLink>
  </div>
</template>

<script lang="ts" setup>
import { computed, onBeforeUnmount, onMounted, ref, shallowRef, watch } from "vue";
import type PhotoSwipeLightbox from "photoswipe/lightbox";
import type { PhotoSwipeEventsMap } from "photoswipe";
import "photoswipe/dist/photoswipe.css";

import CarItems from "~/components/Motors/CarItems.vue";
import "~/assets/scss/photoswipe-overrides.scss";
import Button from "~/components/Button.vue";
import ContactForm from "~/components/Motors/ContactForm.vue";
import {
  carListings,
  findCarListing,
  findPhotoIndex,
  getListingPhotos,
} from "~/utils/carListings";

type GallerySlide = {
  src: string;
  width: number;
  height: number;
  alt: string;
};

type GridTile = GallerySlide & { lightboxIndex: number };
type PswpSlide = PhotoSwipeEventsMap["slideInit"]["slide"];

const DEFAULT_PHOTO_WIDTH = 2048;
const DEFAULT_PHOTO_HEIGHT = 1365;
const GRID_TILES = 5;
const VISIBLE_DETAILS = 4;
const RELATED_CARS = 3;

const route = useRoute();
const slug = computed(() => String(route.params.slug ?? ""));
const listing = computed(() => findCarListing(slug.value) ?? null);

if (!listing.value && import.meta.server) {
  const event = useRequestEvent();
  if (event) setResponseStatus(event, 404, "Vehicle not found");
}

const truncate = (text: string, max: number) =>
  text.length > max ? `${text.slice(0, max - 1).trimEnd()}…` : text;

useSeoMeta({
  title: () => listing.value?.name ?? "Vehicle not found",
  ogTitle: () => listing.value?.name ?? "Vehicle not found",
  description: () =>
    listing.value ? truncate(listing.value.about, 160) : undefined,
  ogDescription: () =>
    listing.value ? truncate(listing.value.about, 160) : undefined,
});

const relatedCars = computed(() =>
  carListings
    .filter((car) => car.slug !== slug.value)
    .slice(0, RELATED_CARS)
    .map((car) => car.slug)
);

const summaryStats = computed(() => listing.value?.summaryStats ?? []);
const detailStats = computed(() => listing.value?.details ?? []);
const showAllDetails = ref(false);
const visibleDetails = computed(() =>
  showAllDetails.value
    ? detailStats.value
    : detailStats.value.slice(0, VISIBLE_DETAILS)
);
const hasMoreDetails = computed(
  () => detailStats.value.length > VISIBLE_DETAILS
);
const detailToggleLabel = computed(() =>
  showAllDetails.value ? "Hide details" : "View more details"
);

const toggleDetails = () => {
  showAllDetails.value = !showAllDetails.value;
};

const scrollToContactForm = () => {
  document
    .getElementById("contact-form")
    ?.scrollIntoView({ behavior: "smooth", block: "start" });
};

const photos = computed(() =>
  listing.value ? getListingPhotos(listing.value) : []
);

const gallerySlides = computed<GallerySlide[]>(() => {
  const current = listing.value;
  if (!current) return [];

  const width = current.gallery.width ?? DEFAULT_PHOTO_WIDTH;
  const height = current.gallery.height ?? DEFAULT_PHOTO_HEIGHT;

  return photos.value.map((photo, index) => ({
    src: photo.url,
    width,
    height,
    alt: `${current.name} photo ${index + 1}`,
  }));
});

const gridGalleryTiles = computed<GridTile[]>(() => {
  const current = listing.value;
  const slides = gallerySlides.value;
  if (!current || !slides.length) return [];

  const gridIndexes = (current.gallery.grid ?? [])
    .map((file) => findPhotoIndex(current, photos.value, file))
    .filter(
      (index, position, all) => index !== -1 && all.indexOf(index) === position
    );

  const indexes = gridIndexes.length
    ? gridIndexes
    : slides.slice(0, GRID_TILES).map((_, index) => index);

  return indexes.map((index) => ({ ...slides[index]!, lightboxIndex: index }));
});

const totalPhotos = computed(() => gallerySlides.value.length);
const viewAllLabel = computed(() =>
  totalPhotos.value > 0 ? `view all ${totalPhotos.value} photos` : "View photos"
);

const lightbox = shallowRef<PhotoSwipeLightbox | null>(null);
let isUnmounted = false;

/**
 * Slides start with the listing's default photo size. Once the photo is
 * loaded, switch to its real size so e.g. portrait photos are not stretched.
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

const registerThumbStrip = (
  instance: PhotoSwipeLightbox,
  slides: GallerySlide[]
) => {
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
          button.setAttribute(
            "aria-label",
            `Go to photo ${slideIndex + 1} of ${slides.length}`
          );
          const thumbImage = document.createElement("img");
          thumbImage.src = slide.src;
          thumbImage.alt = slide.alt;
          thumbImage.loading = "lazy";
          button.appendChild(thumbImage);

          button.addEventListener("click", () => pswpInstance.goTo(slideIndex));
          element.appendChild(button);
          buttons.push(button);
        });

        const highlightActive = () => {
          buttons.forEach((btn, btnIndex) => {
            btn.classList.toggle(
              "is-active",
              btnIndex === pswpInstance.currIndex
            );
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

// Rebuild the gallery only when a different car is shown.
watch(slug, createLightbox);

const openLightbox = (startIndex = 0) => {
  lightbox.value?.loadAndOpen(startIndex);
};

const tileAriaLabel = (tile: GridTile, index: number) => {
  const base = `Open photo ${tile.lightboxIndex + 1} of ${totalPhotos.value}`;
  const isCta = index === gridGalleryTiles.value.length - 1;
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
