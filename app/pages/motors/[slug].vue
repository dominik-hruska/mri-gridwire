<template>
  <div v-if="listing" class="pb-120">
    <div v-if="gridGalleryTiles.length" class="grid-gallery">
      <div
        v-for="(tile, index) in gridGalleryTiles"
        :key="tile.id"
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
        <img :src="tile.thumb" :alt="tile.alt" loading="lazy" />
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
      <span>{{ listing?.name }}</span>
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

    <ContactForm
      v-if="listing"
      :listing-name="listing.name"
      :listing-slug="listing.slug" />

    <div class="container mb-48">
      <h3 class="text-uppercase">You may also like</h3>
    </div>
    <CarItems variant="showcase" :cars="showcaseCars" />
  </div>

  <div v-else class="pb-120 container">
    <p>Vehicle not found.</p>
    <NuxtLink to="/motors">Back to motors</NuxtLink>
  </div>
</template>

<script lang="ts" setup>
import {
  computed,
  onBeforeUnmount,
  onMounted,
  ref,
  shallowRef,
  watch,
} from "vue";
import type PhotoSwipeLightbox from "photoswipe/lightbox";
import "photoswipe/dist/photoswipe.css";

import CarItems from "~/components/Motors/CarItems.vue";
import carListingsData from "~/data/carListings.json";
import type { CarListing } from "~/types/motors";
import "~/assets/scss/photoswipe-overrides.scss";
import Button from "~/components/Button.vue";
import ContactForm from "~/components/Motors/ContactForm.vue";

type PhotoSwipeLightboxCtor = typeof import("photoswipe/lightbox").default;

type GallerySlide = {
  id: string;
  file: string;
  src: string;
  thumb: string;
  msrc: string;
  width: number;
  height: number;
  alt: string;
};

type GridTile = GallerySlide & { lightboxIndex: number };
type Dimensions = { width: number; height: number };

const route = useRoute();

const showcaseCars = [
  "mercedes-amg-gt-black",
  "audi-r8-performance",
  "mercedes-amg-gt-black",
] as const;

const listings = carListingsData as CarListing[];
const fallbackListing = listings[0] ?? null;

const assetManifest = import.meta.glob<string>("~/assets/images/**/*", {
  eager: true,
  import: "default",
});

const assetMap = Object.entries(assetManifest).reduce<Record<string, string>>(
  (acc, [path, url]) => {
    const normalized = path
      .replace(/^.*assets[\\/]/, "")
      .replace(/^images[\\/]/, "")
      .replace(/\\/g, "/");

    acc[normalized] = url;
    acc[`images/${normalized}`] = url;
    return acc;
  },
  {}
);

const imageDimensions = shallowRef<Record<string, Dimensions>>({});

const ensureImageDimensions = (key: string, url: string) => {
  if (!import.meta.client) return;
  if (!key || imageDimensions.value[key]) return;

  const img = new Image();
  img.onload = () => {
    imageDimensions.value = {
      ...imageDimensions.value,
      [key]: {
        width: img.naturalWidth || 1920,
        height: img.naturalHeight || 1280,
      },
    };
  };
  img.src = url;
};

const getImageDimensions = (
  primary: string,
  fallback: Dimensions,
  aliases: string[] = []
) => {
  const map = imageDimensions.value;
  if (primary && map[primary]) return map[primary];
  for (const alias of aliases) {
    if (alias && map[alias]) {
      return map[alias];
    }
  }
  return fallback;
};

const buildFolderSlides = (listing: CarListing): GallerySlide[] => {
  const folder = listing.gallery.folder;
  if (!folder) return [];

  const normalizedFolder = folder
    .replace(/\\/g, "/")
    .replace(/^\.?\//, "")
    .replace(/^images\//, "");

  if (!normalizedFolder) return [];

  const seen = new Set<string>();

  const entries = Object.entries(assetMap)
    .map(([key, url]) => ({
      relative: key.replace(/^images\//, ""),
      url,
    }))
    .filter(({ relative }) => {
      if (!relative.startsWith(normalizedFolder)) return false;
      if (seen.has(relative)) return false;
      seen.add(relative);
      return true;
    })
    .sort((a, b) => a.relative.localeCompare(b.relative));

  const width = listing.gallery.width ?? 1920;
  const height = listing.gallery.height ?? 1280;

  return entries.map(({ relative, url }, index) => {
    const fileName = relative.split("/").pop() ?? relative;
    const id =
      fileName.replace(/\.[^.]+$/, "") || `${listing.slug}-photo-${index + 1}`;

    ensureImageDimensions(relative, url);
    if (fileName) {
      ensureImageDimensions(fileName, url);
    }

    const dimensions = getImageDimensions(
      relative,
      {
        width,
        height,
      },
      fileName ? [fileName] : []
    );

    return {
      id,
      file: relative,
      src: url,
      thumb: url,
      msrc: url,
      width: dimensions.width,
      height: dimensions.height,
      alt: `${listing.name} photo ${index + 1}`,
    };
  });
};

const listing = computed<CarListing | null>(() => {
  const slug = String(route.params.slug ?? "");
  return listings.find((entry) => entry.slug === slug) ?? fallbackListing;
});

const summaryStats = computed(() => listing.value?.summaryStats ?? []);
const detailStats = computed(() => listing.value?.details ?? []);
const showAllDetails = ref(false);
const visibleDetails = computed(() =>
  showAllDetails.value ? detailStats.value : detailStats.value.slice(0, 4)
);
const hasMoreDetails = computed(() => detailStats.value.length > 4);
const detailToggleLabel = computed(() =>
  showAllDetails.value ? "Hide details" : "View more details"
);

const toggleDetails = () => {
  showAllDetails.value = !showAllDetails.value;
};

const scrollToContactForm = () => {
  if (!import.meta.client) return;
  const target = document.getElementById("contact-form");
  if (!target) return;

  target.scrollIntoView({ behavior: "smooth", block: "start" });
};

const resolveAssetPath = (file: string) => {
  const sanitized = file.replace(/\\/g, "/");
  const normalized = sanitized.replace(/^\.?\//, "").replace(/^images\//, "");
  const candidates = [
    normalized,
    `images/${normalized}`,
    sanitized,
    `./${normalized}`,
  ];

  for (const key of candidates) {
    if (assetMap[key]) {
      return assetMap[key];
    }
  }

  if (import.meta.dev) {
    console.warn(`[motors] Missing asset for ${file}`);
  }

  return "";
};

const normalizeGalleryPath = (file: string) =>
  file.replace(/\\/g, "/").replace(/^\.?\//, "").replace(/^images\//, "");

const resolveGridFile = (file: string, folder?: string) => {
  const normalizedFile = normalizeGalleryPath(file);
  if (!normalizedFile) return null;

  const normalizedFolder = folder ? normalizeGalleryPath(folder) : "";
  const candidates: string[] = [];

  if (normalizedFolder && !normalizedFile.includes("/")) {
    candidates.push(`${normalizedFolder}/${normalizedFile}`);
  }

  candidates.push(normalizedFile);

  for (const candidate of candidates) {
    const src = resolveAssetPath(candidate);
    if (src) {
      return { file: candidate, src };
    }
  }

  return null;
};

const buildGridSlides = (listing: CarListing): GallerySlide[] => {
  const grid = listing.gallery.grid ?? [];
  if (!grid.length) return [];

  const width = listing.gallery.width ?? 1920;
  const height = listing.gallery.height ?? 1280;

  return grid
    .map((entry, index) => {
      const resolved = resolveGridFile(entry, listing.gallery.folder);
      if (!resolved) return null;

      const { file, src } = resolved;
      const basename = file.split("/").pop() || "";

      ensureImageDimensions(file, src);
      if (basename) {
        ensureImageDimensions(basename, src);
      }

      const dimensions = getImageDimensions(
        file,
        { width, height },
        basename ? [basename] : []
      );

      const id =
        basename.replace(/\.[^.]+$/, "") ||
        `${listing.slug}-photo-${index + 1}`;

      return {
        id,
        file,
        src,
        thumb: src,
        msrc: src,
        width: dimensions.width,
        height: dimensions.height,
        alt: `${listing.name} photo ${index + 1}`,
      };
    })
    .filter((slide): slide is GallerySlide => Boolean(slide));
};

const gallerySlides = computed<GallerySlide[]>(() => {
  if (!listing.value) return [];

  const folderSlides = buildFolderSlides(listing.value);
  if (folderSlides.length) {
    return folderSlides;
  }

  const manualSlides = listing.value.gallery.all ?? [];
  if (manualSlides.length) {
    const width = listing.value.gallery.width ?? 1920;
    const height = listing.value.gallery.height ?? 1280;

    return manualSlides
      .map((image, index) => {
        const normalizedFile = image.file
          .replace(/\\/g, "/")
          .replace(/^\.?\//, "")
          .replace(/^images\//, "");

        const src = resolveAssetPath(normalizedFile);
        if (!src) return null;

        const basename = normalizedFile.split("/").pop() || "";
        ensureImageDimensions(normalizedFile, src);
        if (basename) {
          ensureImageDimensions(basename, src);
        }

        const thumbPath = (image.thumb ?? image.file)
          .replace(/\\/g, "/")
          .replace(/^\.?\//, "")
          .replace(/^images\//, "");
        const thumbUrl = resolveAssetPath(thumbPath) || src;

        const id =
          image.id ||
          image.file.replace(/\.[^.]+$/, "") ||
          `${listing.value?.slug ?? "photo"}-${index + 1}`;

        const dimensions = getImageDimensions(
          normalizedFile,
          { width: image.width ?? width, height: image.height ?? height },
          basename ? [basename] : []
        );

        return {
          id,
          file: normalizedFile,
          src,
          thumb: thumbUrl,
          msrc: thumbUrl,
          width: dimensions.width,
          height: dimensions.height,
          alt:
            image.alt ||
            `${listing.value?.name ?? "Vehicle"} photo ${index + 1}`,
        };
      })
      .filter((slide): slide is GallerySlide => Boolean(slide));
  }

  if (listing.value.gallery.grid && listing.value.gallery.grid.length) {
    return buildGridSlides(listing.value);
  }

  return [];
});

const gridGalleryTiles = computed<GridTile[]>(() => {
  if (!listing.value) return [];
  const slides = gallerySlides.value;
  if (!slides.length) return [];
  const indexMap = slides.reduce<Record<string, number>>((acc, slide, idx) => {
    acc[slide.id] = idx;
    acc[slide.file] = idx;
    const basename = slide.file.split("/").pop();
    if (basename) {
      acc[basename] = idx;
    }
    return acc;
  }, {});

  const preferredTargets =
    listing.value.gallery.grid && listing.value.gallery.grid.length
      ? listing.value.gallery.grid
      : slides.slice(0, 5).map((slide) => slide.file);

  const normalizedTargets = preferredTargets
    .map((target) =>
      target
        ? target
            .replace(/\\/g, "/")
            .replace(/^\.?\//, "")
            .replace(/^images\//, "")
        : ""
    )
    .filter(Boolean);

  const tiles = normalizedTargets
    .filter((target, idx, arr) => arr.indexOf(target) === idx)
    .map((target) => {
      const index = indexMap[target];
      if (typeof index !== "number") return null;

      return {
        ...slides[index],
        lightboxIndex: index,
      };
    })
    .filter((tile): tile is GridTile => Boolean(tile));

  if (tiles.length) {
    return tiles;
  }

  return slides.slice(0, Math.min(5, slides.length)).map((slide, idx) => ({
    ...slide,
    lightboxIndex: idx,
  }));
});

const totalPhotos = computed(() => gallerySlides.value.length);
const viewAllLabel = computed(() =>
  totalPhotos.value > 0 ? `view all ${totalPhotos.value} photos` : "View photos"
);

const lightbox = shallowRef<PhotoSwipeLightbox | null>(null);
const isMounted = ref(false);
let lightboxCtor: PhotoSwipeLightboxCtor | null = null;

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
          thumbImage.src = slide.thumb || slide.src;
          thumbImage.alt =
            slide.alt || `Go to photo ${slideIndex + 1} of ${slides.length}`;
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
  if (!gallerySlides.value.length) {
    lightbox.value?.destroy();
    lightbox.value = null;
    return;
  }

  const slidesForLightbox = gallerySlides.value;
  const module = lightboxCtor ?? (await import("photoswipe/lightbox")).default;
  lightboxCtor = module;

  lightbox.value?.destroy();

  const instance = new module({
    dataSource: slidesForLightbox,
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

  registerThumbStrip(instance, slidesForLightbox);
  instance.init();
  lightbox.value = instance;
};

onMounted(async () => {
  await createLightbox();
  isMounted.value = true;
});

watch(
  () => gallerySlides.value,
  async () => {
    if (!isMounted.value) return;
    await createLightbox();
  },
  { deep: true }
);

const openLightbox = (startIndex = 0) => {
  lightbox.value?.loadAndOpen(startIndex);
};

const tileAriaLabel = (tile: GridTile, index: number) => {
  const base = `Open photo ${tile.lightboxIndex + 1} of ${totalPhotos.value}`;
  const isCta = index === gridGalleryTiles.value.length - 1;
  return isCta ? `${viewAllLabel.value} (${base.toLowerCase()})` : base;
};

onBeforeUnmount(() => {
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
