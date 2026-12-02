import type { CarCardLabels, CarPhoto } from "../types/car";

/** Slides on a car card, including the "more photos" slide. */
export const CARD_MAX_SLIDES = 5;

export interface CardGallery {
  /** Photo slides in display order. */
  photos: CarPhoto[];
  /** Last slide leading to the detail page; null when all photos fit. */
  more: { photo: CarPhoto; remaining: number } | null;
}

/** Splits the car photos into card slides. */
export function cardGallery(photos: CarPhoto[], maxSlides = CARD_MAX_SLIDES): CardGallery {
  const blurred = photos[maxSlides - 1];
  if (photos.length <= maxSlides || !blurred) return { photos, more: null };

  const shown = photos.slice(0, maxSlides - 1);
  return { photos: shown, more: { photo: blurred, remaining: photos.length - shown.length } };
}

/** Text of the "more photos" slide. */
export function morePhotosText(
  labels: Pick<CarCardLabels, "morePhotos" | "viewPhotos">,
  total: number,
  remaining: number
): string {
  return labels.morePhotos
    ? labels.morePhotos.replace("{count}", String(remaining))
    : labels.viewPhotos.replace("{count}", String(total));
}
