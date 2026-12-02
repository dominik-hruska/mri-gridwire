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
export function photoUrl(
  photo: Pick<CarPhoto, "url" | "width">,
  width: number,
  options: { blur?: number } = {}
): string {
  if (!STORYBLOK_ASSET.test(photo.url)) return photo.url;
  const blur = options.blur ? `blur(${options.blur}):` : "";
  return `${photo.url}/m/${Math.min(width, photo.width)}x0/filters:${blur}quality(80)`;
}

/** `srcset` with the given widths; empty when the photo cannot be resized. */
export function photoSrcset(photo: Pick<CarPhoto, "url" | "width">, widths: number[]): string {
  if (!STORYBLOK_ASSET.test(photo.url)) return "";
  const capped = [...new Set(widths.map((width) => Math.min(width, photo.width)))];
  return capped.map((width) => `${photoUrl(photo, width)} ${width}w`).join(", ");
}

/** Size of the picture a shared link shows (Open Graph). */
export const SHARE_IMAGE = { width: 1200, height: 630 };

/** Photo cropped to the share size by the Storyblok Image Service. */
export function shareImageUrl(photo: Pick<CarPhoto, "url">): string {
  if (!STORYBLOK_ASSET.test(photo.url)) return photo.url;
  return `${photo.url}/m/${SHARE_IMAGE.width}x${SHARE_IMAGE.height}/filters:quality(80)`;
}

export function toCarPhoto(asset: SbAsset | null | undefined, alt: string): CarPhoto | null {
  if (!asset?.filename) return null;
  const size = assetDimensions(asset.filename) ?? FALLBACK_SIZE;
  return { url: asset.filename, ...size, alt: asset.alt || alt };
}
