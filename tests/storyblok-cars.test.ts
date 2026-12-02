import { describe, expect, it } from "vitest";
import { carDetailLabels, toCarListing } from "../app/utils/storyblokCars";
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

  it("uses the cover photo, or the first photo without one", () => {
    const withCover = toCarListing(
      story({ cover: photo("cover.jpg"), photos: [photo("a.jpg"), photo("b.jpg")] }),
      settingsFixture
    );
    expect(withCover.cover?.url).toMatch(/cover\.jpg$/);
    expect(withCover.photos.map((p) => p.alt)).toEqual([
      "Porsche 991.2 Turbo photo 1",
      "Porsche 991.2 Turbo photo 2",
    ]);

    const withoutCover = toCarListing(story({ photos: [photo("a.jpg")] }), settingsFixture);
    expect(withoutCover.cover?.url).toMatch(/a\.jpg$/);
  });

  it("handles a car without photos and optional texts", () => {
    const listing = toCarListing(story({}), settingsFixture);
    expect(listing.cover).toBeNull();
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
      detailButton: "Detail",
    });
    expect(labels.form).toMatchObject({ title: "Contact seller", sending: "sending…" });
  });
});
