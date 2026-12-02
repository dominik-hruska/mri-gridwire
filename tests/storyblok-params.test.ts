import { createHash } from "node:crypto";
import { describe, expect, it } from "vitest";
import {
  isValidPreview,
  normalizeSlug,
  previewParamsFromQuery,
} from "../server/utils/storyblokParams";

const previewToken = "preview-token";
const now = 1_800_000_000_000; // ms
const options = { spaceId: "268157", previewToken, now };
const sign = (spaceId: string, timestamp: string) =>
  createHash("sha1").update(`${spaceId}:${previewToken}:${timestamp}`).digest("hex");
const fresh = String(now / 1000 - 60);

describe("isValidPreview", () => {
  it("accepts a fresh signature for our space", () => {
    expect(
      isValidPreview({ spaceId: "268157", timestamp: fresh, token: sign("268157", fresh) }, options)
    ).toBe(true);
  });

  it("rejects a wrong token", () => {
    expect(
      isValidPreview({ spaceId: "268157", timestamp: fresh, token: "0".repeat(40) }, options)
    ).toBe(false);
  });

  it("rejects a signature older than an hour", () => {
    const old = String(now / 1000 - 3601);
    expect(
      isValidPreview({ spaceId: "268157", timestamp: old, token: sign("268157", old) }, options)
    ).toBe(false);
  });

  it("rejects a timestamp from the future", () => {
    const future = String(now / 1000 + 600);
    expect(
      isValidPreview({ spaceId: "268157", timestamp: future, token: sign("268157", future) }, options)
    ).toBe(false);
  });

  it("rejects another space", () => {
    expect(isValidPreview({ spaceId: "1", timestamp: fresh, token: sign("1", fresh) }, options)).toBe(
      false
    );
  });

  it("rejects missing params or a missing preview token", () => {
    expect(isValidPreview({}, options)).toBe(false);
    expect(
      isValidPreview(
        { spaceId: "268157", timestamp: fresh, token: sign("268157", fresh) },
        { ...options, previewToken: "" }
      )
    ).toBe(false);
  });
});

describe("previewParamsFromQuery", () => {
  it("reads the bracketed editor params", () => {
    expect(
      previewParamsFromQuery({
        "_storyblok_tk[space_id]": "268157",
        "_storyblok_tk[timestamp]": "1",
        "_storyblok_tk[token]": "abc",
        other: "x",
      })
    ).toEqual({ spaceId: "268157", timestamp: "1", token: "abc" });
  });
});

describe("normalizeSlug", () => {
  it("maps the root to home", () => {
    expect(normalizeSlug("")).toBe("home");
    expect(normalizeSlug("/")).toBe("home");
  });

  it("trims slashes and keeps nested slugs", () => {
    expect(normalizeSlug("/motors/")).toBe("motors");
    expect(normalizeSlug("motors/porsche-9912-turbo")).toBe("motors/porsche-9912-turbo");
  });

  it("rejects anything that is not a slug", () => {
    expect(normalizeSlug("../secret")).toBeNull();
    expect(normalizeSlug("a//b")).toBeNull();
    expect(normalizeSlug("motors?x=1")).toBeNull();
  });
});
