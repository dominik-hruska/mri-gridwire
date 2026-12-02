import StoryblokClient from "storyblok-js-client";
import type { H3Event } from "h3";
import { isValidPreview, previewParamsFromQuery } from "./storyblokParams";

export const STORYBLOK_SPACE_ID = "268157";

let client: StoryblokClient | undefined;

/**
 * Server-side Storyblok client. cv "manual": no cache version is pinned, so a
 * warm Netlify Function always reads the latest published content.
 */
export function useStoryblokClient(): StoryblokClient {
  const { storyblokPreviewToken } = useRuntimeConfig();
  if (!storyblokPreviewToken) {
    throw createError({
      statusCode: 500,
      statusMessage: "NUXT_STORYBLOK_PREVIEW_TOKEN is not set",
    });
  }
  client ??= new StoryblokClient({
    accessToken: storyblokPreviewToken,
    region: "eu",
    timeout: 8, // seconds (storyblok-js-client multiplies by 1000)
    cache: { type: "none", cv: "manual" },
  });
  return client;
}

/** "draft" on the dev server and for verified Visual Editor requests. */
export function resolveVersion(event: H3Event): "draft" | "published" {
  if (import.meta.dev) return "draft";
  const { storyblokPreviewToken } = useRuntimeConfig();
  const params = previewParamsFromQuery(getQuery(event));
  return isValidPreview(params, {
    spaceId: STORYBLOK_SPACE_ID,
    previewToken: storyblokPreviewToken,
  })
    ? "draft"
    : "published";
}

/** Maps a storyblok-js-client error to the HTTP error the page shows. */
export function toHttpError(error: unknown) {
  const status = (error as { status?: number } | null)?.status;
  return status === 404
    ? createError({ statusCode: 404, statusMessage: "Page not found" })
    : createError({ statusCode: 502, statusMessage: "Storyblok request failed" });
}
