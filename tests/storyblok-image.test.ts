import { describe, expect, it } from "vitest";
import { assetDimensions, photoUrl, toCarPhoto } from "../app/utils/storyblokImage";

const url = "https://a.storyblok.com/f/268157/2048x1365/abc123/dsc_5308.jpg";

describe("assetDimensions", () => {
  it("reads the size from a Storyblok asset URL", () => {
    expect(assetDimensions(url)).toEqual({ width: 2048, height: 1365 });
  });

  it("returns null for other URLs", () => {
    expect(assetDimensions("/_nuxt/photo.jpg")).toBeNull();
  });
});

describe("photoUrl", () => {
  it("asks the image service for the given width", () => {
    expect(photoUrl({ url, width: 2048 }, 800)).toBe(`${url}/m/800x0/filters:quality(80)`);
  });

  it("never upscales", () => {
    expect(photoUrl({ url, width: 1200 }, 2048)).toBe(`${url}/m/1200x0/filters:quality(80)`);
  });

  it("keeps non-Storyblok URLs", () => {
    expect(photoUrl({ url: "/photo.jpg", width: 100 }, 800)).toBe("/photo.jpg");
  });
});

describe("toCarPhoto", () => {
  it("builds a photo with size and alt text", () => {
    expect(toCarPhoto({ id: 1, filename: url, alt: "" }, "Porsche photo 1")).toEqual({
      url,
      width: 2048,
      height: 1365,
      alt: "Porsche photo 1",
    });
  });

  it("prefers the asset alt text", () => {
    expect(toCarPhoto({ id: 1, filename: url, alt: "Front" }, "fallback")?.alt).toBe("Front");
  });

  it("returns null for an empty asset", () => {
    expect(toCarPhoto({ id: null, filename: "" }, "x")).toBeNull();
    expect(toCarPhoto(null, "x")).toBeNull();
  });
});
