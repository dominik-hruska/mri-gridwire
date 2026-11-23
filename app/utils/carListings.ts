import carListingsData from "~/data/carListings.json";
import type { CarListing } from "~/types/motors";

export interface CarPhoto {
  /** Path relative to assets/images, e.g. "porsche/9912-turbo/DSC_7660.jpg" */
  file: string;
  url: string;
}

export const carListings = carListingsData as CarListing[];

export const findCarListing = (slug: string) =>
  carListings.find((listing) => listing.slug === slug);

const assetUrls = import.meta.glob<string>("~/assets/images/**/*", {
  eager: true,
  import: "default",
});

const normalizePath = (path: string) =>
  path
    .replace(/\\/g, "/")
    .replace(/^\.?\//, "")
    .replace(/^images\//, "")
    .replace(/\/$/, "");

const allPhotos: CarPhoto[] = Object.entries(assetUrls)
  .map(([path, url]) => ({
    file: path.replace(/\\/g, "/").replace(/^(.*\/)?assets\/images\//, ""),
    url,
  }))
  .sort((a, b) => a.file.localeCompare(b.file));

const warnMissing = (listing: CarListing, file: string) => {
  if (import.meta.dev) {
    console.warn(
      `[motors] ${listing.slug}: photo "${file}" not found in "${listing.gallery.folder}"`
    );
  }
};

/** All photos in the listing's folder, sorted by file name. */
export const getListingPhotos = (listing: CarListing): CarPhoto[] => {
  const prefix = `${normalizePath(listing.gallery.folder)}/`;
  return allPhotos.filter(({ file }) => file.startsWith(prefix));
};

/** Index of a gallery file (bare name or path) within the listing photos. */
export const findPhotoIndex = (
  listing: CarListing,
  photos: CarPhoto[],
  file: string
) => {
  const normalized = normalizePath(file);
  const target = normalized.includes("/")
    ? normalized
    : `${normalizePath(listing.gallery.folder)}/${normalized}`;
  const index = photos.findIndex((photo) => photo.file === target);
  if (index === -1) warnMissing(listing, file);
  return index;
};

const isPrimaryFile = (file: string) =>
  /^primary\.[^.]+$/i.test(file.split("/").pop() ?? "");

/**
 * Cover photo: `gallery.primary`, then a file named "primary.*",
 * then the first grid photo, then the first photo in the folder.
 */
export const getListingCover = (listing: CarListing): string => {
  const photos = getListingPhotos(listing);
  const byName = (file?: string) => {
    if (!file) return undefined;
    const index = findPhotoIndex(listing, photos, file);
    return index === -1 ? undefined : photos[index];
  };

  const cover =
    byName(listing.gallery.primary) ??
    photos.find((photo) => isPrimaryFile(photo.file)) ??
    byName(listing.gallery.grid?.[0]) ??
    photos[0];

  return cover?.url ?? "";
};
