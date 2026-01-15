<template>
  <div class="container">
    <div class="cards" :class="{ 'cards-showcase': isShowcase }">
      <article v-for="car in displayedCars" :key="car.id" class="card">
        <div>
          <img
            v-if="car.image"
            :src="car.image"
            :alt="`${car.name} photo`"
            class="card-img" />

          <div class="p-24">
            <h4 class="mb-4 text-uppercase">{{ car.name }}</h4>
            <p class="mb-16 text-uppercase color-dark-grey">
              {{ car.subtitle }}
            </p>

            <ul class="description color-dark-grey">
              <li v-for="fact in car.facts" :key="fact">
                {{ fact }}
              </li>
            </ul>
          </div>
        </div>

        <div class="info-wrapper">
          <div class="p-24 price">
            <p>{{ car.price }}</p>
          </div>
          <NuxtLink
            class="detail py-24 px-48 text-uppercase"
            :to="`/motors/${car.slug}`">
            <h6>Detail</h6>
          </NuxtLink>
        </div>
      </article>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from "vue";
import carListingsData from "~/data/carListings.json";
import type { CarListing } from "~/types/motors";

type Props = {
  variant?: "default" | "showcase";
  cars?: readonly string[];
  limit?: number;
};

interface CarCard {
  id: string;
  slug: string;
  name: string;
  subtitle: string;
  price: string;
  facts: string[];
  image: string;
}

const props = withDefaults(defineProps<Props>(), {
  variant: "default",
  cars: () => [] as readonly string[],
});

const listings = carListingsData as CarListing[];

const assetManifest = import.meta.glob<string>("~/assets/images/**/*", {
  eager: true,
  import: "default",
});

const assetEntries = Object.entries(assetManifest).map(([path, url]) => ({
  relative: path
    .replace(/^.*assets[\\/]/, "")
    .replace(/^images[\\/]/, "")
    .replace(/\\/g, "/"),
  url,
}));

const assetMap = assetEntries.reduce<Record<string, string>>(
  (acc, { relative, url }) => {
    acc[relative] = url;
    acc[`images/${relative}`] = url;
    return acc;
  },
  {}
);

const normalizeAssetPath = (file: string) =>
  file
    .replace(/\\/g, "/")
    .replace(/^\.?\//, "")
    .replace(/^images\//, "");

const resolveAssetPath = (file: string) => {
  const normalized = normalizeAssetPath(file);
  const candidates = [normalized, `images/${normalized}`];
  for (const key of candidates) {
    if (assetMap[key]) return assetMap[key];
  }
  return "";
};

const resolveGalleryAsset = (file: string, folder?: string) => {
  const normalizedFile = normalizeAssetPath(file);
  if (!normalizedFile) return "";

  const normalizedFolder = folder
    ? normalizeAssetPath(folder).replace(/\/$/, "")
    : "";
  const candidates: string[] = [];

  if (normalizedFolder && !normalizedFile.includes("/")) {
    candidates.push(`${normalizedFolder}/${normalizedFile}`);
  }

  candidates.push(normalizedFile);

  for (const candidate of candidates) {
    const resolved = resolveAssetPath(candidate);
    if (resolved) return resolved;
  }

  return "";
};

const isPrimaryFile = (file?: string) => {
  if (!file) return false;
  const filename = normalizeAssetPath(file).split("/").pop() ?? "";
  const basename = filename.replace(/\.[^/.]+$/, "").toLowerCase();
  return basename === "primary";
};

const findFolderImage = (folder?: string) => {
  if (!folder) return "";
  const normalizedFolder = normalizeAssetPath(folder);
  const inFolder = assetEntries
    .filter(({ relative }) => relative.startsWith(normalizedFolder))
    .sort((a, b) => a.relative.localeCompare(b.relative));

  // Prefer a file named "primary.*" inside the folder
  const primary = inFolder.find(({ relative }) => isPrimaryFile(relative));
  if (primary) return primary.url;

  return inFolder[0]?.url ?? "";
};

const collectFacts = (listing: CarListing) => {
  const stats = listing.summaryStats
    ?.map((stat) => stat.value)
    ?.filter(Boolean);
  if (stats && stats.length) return stats;

  const details = listing.details
    ?.map((detail) => detail.value)
    ?.filter(Boolean);
  return details && details.length ? details : [];
};

const getListingImage = (listing: CarListing) => {
  const primary = listing.gallery["primary"];
  if (primary) {
    const resolved = resolveGalleryAsset(primary, listing.gallery.folder);
    if (resolved) return resolved;
  }

  const gridCandidates = listing.gallery.grid ?? [];

  if (gridCandidates.length) {
    const primaryFromGrid = gridCandidates.find((file) => isPrimaryFile(file));
    if (primaryFromGrid) {
      const resolved = resolveGalleryAsset(
        primaryFromGrid,
        listing.gallery.folder
      );
      if (resolved) return resolved;
    }

    for (const candidate of gridCandidates) {
      const resolved = resolveGalleryAsset(candidate, listing.gallery.folder);
      if (resolved) return resolved;
    }

    return "";
  }

  // 1) Explicit primary in gallery.all (id === "primary" or filename "primary.*")
  const primaryFromAll = listing.gallery.all?.find(
    (image) => image.id === "primary" || isPrimaryFile(image.file)
  );
  if (primaryFromAll) {
    const resolved = resolveGalleryAsset(
      primaryFromAll.file,
      listing.gallery.folder
    );
    if (resolved) return resolved;
  }

  const manualCandidates =
    listing.gallery.all?.map((image) => image.file) ?? [];
  const candidates = [...manualCandidates];

  for (const candidate of candidates) {
    const resolved = resolveGalleryAsset(candidate, listing.gallery.folder);
    if (resolved) return resolved;
  }

  const folderImage = findFolderImage(listing.gallery.folder);
  if (folderImage) return folderImage;

  return "";
};

const toCarCard = (listing: CarListing): CarCard => ({
  id: listing.slug,
  slug: listing.slug,
  name: listing.name,
  subtitle: listing.subtitle,
  price: listing.price,
  facts: collectFacts(listing),
  image: getListingImage(listing),
});

const allCars: CarCard[] = listings.map(toCarCard);

const carLookup = allCars.reduce<Record<string, CarCard>>((acc, car) => {
  acc[car.id] = car;
  return acc;
}, {});

const isShowcase = computed(() => props.variant === "showcase");

const displayedCars = computed(() => {
  const limit = props.limit ?? (isShowcase.value ? 3 : 2);

  if (!isShowcase.value) return allCars.slice(0, limit);

  const explicit = props.cars
    .map((id) => carLookup[id])
    .filter((car): car is CarCard => Boolean(car))
    .slice(0, limit);

  return explicit.length > 0 ? explicit : allCars.slice(0, limit);
});
</script>

<style lang="scss" scoped>
.cards {
  display: grid;
  gap: space(32) space(8);

  @include media-up(md) {
    grid-template-columns: repeat(2, 1fr);
  }

  &.cards-showcase {
    @include media-up(lg) {
      grid-template-columns: repeat(3, 1fr);
    }
  }

  .card {
    display: inline-flex;
    justify-content: space-between;
    flex-direction: column;
    border: pxToRem(1) solid #cac8c5;

    .card-img {
      width: 100%;
    }

    .description {
      margin: 0;
      padding: 0;
      display: flex;
      flex-wrap: wrap;
      gap: space(4) space(16);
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
        display: inline-flex;
        align-items: center;
        justify-content: center;
        position: relative;
        overflow: hidden;
        isolation: isolate;
        color: color(black);
        text-decoration: none;
        background: transparent;
        transition: color 0.2s ease, border-color 0.25s ease;

        &::before {
          content: "";
          position: absolute;
          inset: 0;
          background: color(dark-green);
          transform: scaleX(0);
          transform-origin: left;
          transition: transform 0.25s ease;
          z-index: -1;
        }

        &:hover,
        &:focus-visible {
          color: color(base);

          &::before {
            transform: scaleX(1);
          }
        }
      }
    }
  }
}
</style>
