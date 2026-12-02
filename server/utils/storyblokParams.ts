import { createHash, timingSafeEqual } from "node:crypto";

export const PREVIEW_MAX_AGE_SECONDS = 3600;
const PREVIEW_MAX_CLOCK_SKEW_SECONDS = 300;
const SLUG_PATTERN = /^[a-z0-9][a-z0-9/_-]*$/;

export interface PreviewParams {
  spaceId?: string;
  timestamp?: string;
  token?: string;
}

/** Story path for a URL path: "" → "home"; null for anything that is not a slug. */
export function normalizeSlug(raw: string): string | null {
  const slug = raw.trim().toLowerCase().replace(/^\/+|\/+$/g, "");
  if (!slug) return "home";
  return SLUG_PATTERN.test(slug) && !slug.includes("//") ? slug : null;
}

/** Visual Editor params; the editor adds them to the preview URL. */
export function previewParamsFromQuery(query: Record<string, unknown>): PreviewParams {
  const read = (key: string) =>
    typeof query[key] === "string" ? (query[key] as string) : undefined;
  return {
    spaceId: read("_storyblok_tk[space_id]"),
    timestamp: read("_storyblok_tk[timestamp]"),
    token: read("_storyblok_tk[token]"),
  };
}

/**
 * True for requests from the Storyblok Visual Editor:
 * token = sha1("<space_id>:<preview_token>:<timestamp>"), at most an hour old.
 */
export function isValidPreview(
  params: PreviewParams,
  options: { spaceId: string; previewToken: string; now?: number }
): boolean {
  const { spaceId, timestamp, token } = params;
  if (!spaceId || !timestamp || !token || !options.previewToken) return false;
  if (spaceId !== options.spaceId) return false;

  const issuedAt = Number(timestamp);
  const nowSeconds = Math.floor((options.now ?? Date.now()) / 1000);
  if (!Number.isInteger(issuedAt)) return false;
  if (nowSeconds - issuedAt > PREVIEW_MAX_AGE_SECONDS) return false;
  if (issuedAt - nowSeconds > PREVIEW_MAX_CLOCK_SKEW_SECONDS) return false;

  const expected = createHash("sha1")
    .update(`${spaceId}:${options.previewToken}:${timestamp}`)
    .digest("hex");
  return (
    expected.length === token.length &&
    timingSafeEqual(Buffer.from(expected), Buffer.from(token))
  );
}
