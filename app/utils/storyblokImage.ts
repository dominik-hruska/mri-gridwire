import type { CarPhoto } from "../types/car";
import type { SbAsset } from "../types/storyblok";

const STORYBLOK_ASSET = /^https:\/\/a\.storyblok\.com\/f\/\d+\/(\d+)x(\d+)\//;
const FALLBACK_SIZE = { width: 2048, height: 1365 };

/** Width and height encoded in a Storyblok asset URL. */
export function assetDimensions(url: string): { width: number; height: number } | null {
  const match = STORYBLOK_ASSET.exec(url);
  return match ? { width: Number(match[1]), height: Number(match[2]) } : null;
}

/** Photo resized by the Storyblok Image Service (never upscaled). */
export function photoUrl(photo: Pick<CarPhoto, "url" | "width">, width: number): string {
  if (!STORYBLOK_ASSET.test(photo.url)) return photo.url;
  return `${photo.url}/m/${Math.min(width, photo.width)}x0/filters:quality(80)`;
}

export function toCarPhoto(asset: SbAsset | null | undefined, alt: string): CarPhoto | null {
  if (!asset?.filename) return null;
  const size = assetDimensions(asset.filename) ?? FALLBACK_SIZE;
  return { url: asset.filename, ...size, alt: asset.alt || alt };
}
