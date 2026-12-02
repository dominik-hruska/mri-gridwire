import type { CarCardLabels, CarPhoto } from "../types/car";
import { clamp } from "./motion";

/** Slides on a car card, including the "more photos" slide. */
export const CARD_MAX_SLIDES = 5;
/** Part of the slide width a drag must cover to move to the neighbouring slide. */
const DRAG_STEP = 0.15;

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

/**
 * Slide to settle on after the photos were dragged by `dx` px (negative =
 * to the left, towards the next slide). Moves one slide at most.
 */
export function slideAfterDrag(from: number, dx: number, width: number, count: number): number {
  const step = Math.abs(dx) < width * DRAG_STEP ? 0 : -Math.sign(dx);
  return clamp(from + step, 0, count - 1);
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
