import { describe, expect, it } from "vitest";
import {
  carCardLabels,
  carDetailLabels,
  siteShareImage,
  toCarListing,
} from "../app/utils/storyblokCars";
import type { CarContent, SbStory } from "../app/types/storyblok";
import { settingsFixture } from "./fixtures/settings";

const photo = (name: string) => ({
  id: 1,
  filename: `https://a.storyblok.com/f/268157/2048x1365/abc/${name}`,
});

const story = (content: Partial<CarContent>): SbStory<CarContent> => ({
  id: 1,
  uuid: "uuid",
  name: "Porsche 991.2 Turbo",
  slug: "porsche-9912-turbo",
  full_slug: "motors/porsche-9912-turbo",
  content: {
    _uid: "car",
    component: "car",
    name: "Porsche 991.2 Turbo",
    price: "149 753 €",
    ...content,
  },
});

describe("toCarListing", () => {
  it("builds summary stats and details in the fixed order", () => {
    const listing = toCarListing(
      story({
        year: "2016",
        mileage: "37 800 km",
        gearbox: "PDK",
        displacement: "3.800 ccm",
        fuel: "Petrol",
        price_czk: "3 639 000 CZK",
        vat: "Yes",
        extra_details: [{ _uid: "x", component: "car-detail", label: "warranty", value: "2027" }],
      }),
      settingsFixture
    );

    expect(listing.slug).toBe("porsche-9912-turbo");
    expect(listing.summaryStats).toEqual([
      { label: "year", value: "2016" },
      { label: "mileage", value: "37 800 km" },
      { label: "gearbox", value: "PDK" },
      { label: "engine", value: "3.800 ccm" },
    ]);
    expect(listing.details).toEqual([
      { label: "year", value: "2016" },
      { label: "displacement", value: "3.800 ccm" },
      { label: "gearbox", value: "PDK" },
      { label: "fuel", value: "Petrol" },
      { label: "price CZK", value: "3 639 000 CZK" },
      { label: "VAT", value: "Yes" },
      { label: "warranty", value: "2027" },
    ]);
  });

  const names = (photos: { url: string }[]) => photos.map((p) => p.url.split("/").pop());

  it("puts the cover first and does not repeat it", () => {
    const listing = toCarListing(
      story({
        cover: photo("b.jpg"),
        photos: [photo("a.jpg"), photo("b.jpg"), photo("c.jpg")],
      }),
      settingsFixture
    );
    expect(names(listing.photos)).toEqual(["b.jpg", "a.jpg", "c.jpg"]);
    expect(listing.photos.map((p) => p.alt)).toEqual([
      "Porsche 991.2 Turbo photo 1",
      "Porsche 991.2 Turbo photo 2",
      "Porsche 991.2 Turbo photo 3",
    ]);
  });

  it("adds a cover that is not in the gallery", () => {
    const listing = toCarListing(
      story({ cover: photo("cover.jpg"), photos: [photo("a.jpg")] }),
      settingsFixture
    );
    expect(names(listing.photos)).toEqual(["cover.jpg", "a.jpg"]);
  });

  it("keeps the gallery order without a cover", () => {
    const listing = toCarListing(
      story({ photos: [photo("a.jpg"), photo("b.jpg")] }),
      settingsFixture
    );
    expect(names(listing.photos)).toEqual(["a.jpg", "b.jpg"]);
  });

  it("handles a car without photos and optional texts", () => {
    const listing = toCarListing(story({}), settingsFixture);
    expect(listing.photos).toEqual([]);
    expect(listing.subtitle).toBe("");
    expect(listing.summaryStats).toEqual([]);
  });
});

describe("carDetailLabels", () => {
  it("maps settings to the detail page labels", () => {
    const labels = carDetailLabels(settingsFixture);
    expect(labels).toMatchObject({
      brand: "Gridwire",
      motors: "motors",
      viewPhotos: "view all {count} photos",
      card: {
        detail: "Detail",
        morePhotos: "view {count} more photos",
        viewPhotos: "view all {count} photos",
      },
    });
    expect(labels.form).toMatchObject({ title: "Contact seller", sending: "sending…" });
  });
});

describe("siteShareImage", () => {
  const car = (cover?: string) =>
    toCarListing(story(cover ? { cover: photo(cover) } : {}), settingsFixture);

  it("uses the image set in settings", () => {
    const settings = { ...settingsFixture, share_image: photo("share.jpg") };
    expect(siteShareImage(settings, [car("a.jpg")])).toMatchObject({
      url: photo("share.jpg").filename,
      alt: "Gridwire",
    });
  });

  it("falls back to the cover of the first car", () => {
    expect(siteShareImage(settingsFixture, [car("a.jpg"), car("b.jpg")])).toMatchObject({
      url: photo("a.jpg").filename,
      alt: "Porsche 991.2 Turbo photo 1",
    });
  });

  it("treats an emptied settings field as not set", () => {
    const settings = { ...settingsFixture, share_image: { id: null, filename: "" } };
    expect(siteShareImage(settings, [car("a.jpg")])?.url).toBe(photo("a.jpg").filename);
  });

  it("skips cars without photos", () => {
    expect(siteShareImage(settingsFixture, [car(), car("b.jpg")])?.url).toBe(
      photo("b.jpg").filename
    );
  });

  it("is null when there is nothing to show", () => {
    expect(siteShareImage(settingsFixture, [car()])).toBeNull();
  });
});

describe("carCardLabels", () => {
  it("has an empty 'more photos' label when Storyblok has none", () => {
    const labels = carCardLabels({ ...settingsFixture, label_more_photos: undefined });
    expect(labels.morePhotos).toBe("");
  });
});
