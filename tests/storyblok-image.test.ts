import { describe, expect, it } from "vitest";
import {
  assetDimensions,
  photoSrcset,
  photoUrl,
  shareImageUrl,
  toCarPhoto,
} from "../app/utils/storyblokImage";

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

  it("blurs through the image service", () => {
    expect(photoUrl({ url, width: 2048 }, 320, { blur: 12 })).toBe(
      `${url}/m/320x0/filters:blur(12):quality(80)`
    );
  });
});

describe("photoSrcset", () => {
  it("lists the widths with descriptors", () => {
    expect(photoSrcset({ url, width: 2048 }, [480, 800])).toBe(
      `${url}/m/480x0/filters:quality(80) 480w, ${url}/m/800x0/filters:quality(80) 800w`
    );
  });

  it("caps the widths at the photo size without duplicates", () => {
    expect(photoSrcset({ url, width: 1000 }, [480, 1200, 1600])).toBe(
      `${url}/m/480x0/filters:quality(80) 480w, ${url}/m/1000x0/filters:quality(80) 1000w`
    );
  });

  it("is empty for non-Storyblok URLs", () => {
    expect(photoSrcset({ url: "/photo.jpg", width: 100 }, [480])).toBe("");
  });
});

describe("shareImageUrl", () => {
  it("crops the photo to the Open Graph size", () => {
    expect(shareImageUrl({ url })).toBe(`${url}/m/1200x630/filters:quality(80)`);
  });

  it("keeps non-Storyblok URLs", () => {
    expect(shareImageUrl({ url: "/photo.jpg" })).toBe("/photo.jpg");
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
