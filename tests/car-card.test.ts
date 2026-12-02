import { describe, expect, it } from "vitest";
import { cardGallery, morePhotosText, slideAfterDrag } from "../app/utils/carCard";
import type { CarPhoto } from "../app/types/car";

const photos = (count: number): CarPhoto[] =>
  Array.from({ length: count }, (_, index) => ({
    url: `/photo-${index + 1}.jpg`,
    width: 2048,
    height: 1365,
    alt: `photo ${index + 1}`,
  }));
const urls = (list: CarPhoto[]) => list.map((photo) => photo.url);

describe("cardGallery", () => {
  it("shows 4 photos and a 'more' slide when there are more than 5", () => {
    const gallery = cardGallery(photos(16));
    expect(urls(gallery.photos)).toEqual([
      "/photo-1.jpg",
      "/photo-2.jpg",
      "/photo-3.jpg",
      "/photo-4.jpg",
    ]);
    expect(gallery.more?.photo.url).toBe("/photo-5.jpg");
    expect(gallery.more?.remaining).toBe(12);
  });

  it("shows all photos when they fit", () => {
    const gallery = cardGallery(photos(5));
    expect(gallery.photos).toHaveLength(5);
    expect(gallery.more).toBeNull();
  });

  it("handles a car without photos", () => {
    expect(cardGallery([])).toEqual({ photos: [], more: null });
  });
});

describe("morePhotosText", () => {
  const labels = {
    morePhotos: "view {count} more photos",
    viewPhotos: "view all {count} photos",
  };

  it("fills in the photos that are not on the card", () => {
    expect(morePhotosText(labels, 16, 12)).toBe("view 12 more photos");
  });

  it("falls back to the total when the label is empty", () => {
    expect(morePhotosText({ ...labels, morePhotos: "" }, 16, 12)).toBe("view all 16 photos");
  });
});

describe("slideAfterDrag", () => {
  const width = 900;
  const count = 5;

  it("returns to the same slide after a short drag", () => {
    expect(slideAfterDrag(1, -60, width, count)).toBe(1);
    expect(slideAfterDrag(1, 60, width, count)).toBe(1);
  });

  it("moves to the next slide when dragged to the left", () => {
    expect(slideAfterDrag(1, -200, width, count)).toBe(2);
  });

  it("moves to the previous slide when dragged to the right", () => {
    expect(slideAfterDrag(1, 200, width, count)).toBe(0);
  });

  it("moves one slide at most", () => {
    expect(slideAfterDrag(1, -2000, width, count)).toBe(2);
  });

  it("stays within the first and the last slide", () => {
    expect(slideAfterDrag(0, 400, width, count)).toBe(0);
    expect(slideAfterDrag(4, -400, width, count)).toBe(4);
  });
});
