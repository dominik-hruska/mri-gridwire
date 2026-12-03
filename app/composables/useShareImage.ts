import type { CarPhoto } from "~/types/car";

/** Open Graph and Twitter tags for the picture a shared link shows. */
export function useShareImage(photo: () => Pick<CarPhoto, "url" | "alt"> | null | undefined) {
  useSeoMeta({
    ogImage: () => {
      const image = photo();
      return image ? shareImageUrl(image) : undefined;
    },
    ogImageWidth: () => (photo() ? SHARE_IMAGE.width : undefined),
    ogImageHeight: () => (photo() ? SHARE_IMAGE.height : undefined),
    ogImageAlt: () => photo()?.alt,
    twitterCard: () => (photo() ? "summary_large_image" : undefined),
  });
}
