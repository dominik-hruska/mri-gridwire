import { describe, expect, it } from "vitest";
import {
  homeContent,
  orderPhotos,
  settingsContent,
  toCarContent,
} from "../scripts/storyblok/lib/content.mjs";

const uid = () => "uid";

describe("orderPhotos", () => {
  it("puts grid photos first, deduplicated, then the rest by name", () => {
    expect(
      orderPhotos(
        ["b.jpg", "d.jpg", "a.jpg", "c.jpg"],
        ["c.jpg", "a.jpg", "c.jpg", "missing.jpg"]
      )
    ).toEqual(["c.jpg", "a.jpg", "b.jpg", "d.jpg"]);
  });

  it("sorts by name without a grid", () => {
    expect(orderPhotos(["b.jpg", "a.jpg"])).toEqual(["a.jpg", "b.jpg"]);
  });
});

describe("toCarContent", () => {
  const listing = {
    slug: "porsche-test",
    name: "Porsche Test",
    price: "100 €",
    subtitle: "PCCB",
    location: "Prague",
    about: "Nice car",
    summaryStats: [
      { label: "year", value: "2021" },
      { label: "mileage", value: "10 000 km" },
      { label: "gearbox", value: "PDK" },
      { label: "engine", value: "3.745 ccm" },
    ],
    details: [
      { label: "year", value: "2021" },
      { label: "displacement", value: "3.745 ccm" },
      { label: "exterior color", value: "Black" },
      { label: "vin suffix", value: "WP0ZZZ" },
      { label: "price CZK", value: "2 500 000 CZK" },
      { label: "VAT", value: "Yes" },
      { label: "warranty", value: "2027" },
    ],
    gallery: { folder: "porsche/test", primary: "b.jpg", grid: ["b.jpg"] },
  };
  const assetFor = (file: string) => ({
    id: file.length,
    filename: `https://a.storyblok.com/f/268157/2048x1365/abc/${file}`,
  });

  it("maps summary and detail labels to fields", () => {
    expect(toCarContent(listing, ["b.jpg", "a.jpg"], assetFor, uid)).toMatchObject({
      component: "car",
      name: "Porsche Test",
      price: "100 €",
      subtitle: "PCCB",
      year: "2021",
      mileage: "10 000 km",
      gearbox: "PDK",
      displacement: "3.745 ccm",
      exterior_color: "Black",
      vin: "WP0ZZZ",
      price_czk: "2 500 000 CZK",
      vat: "Yes",
    });
  });

  it("keeps unknown detail labels as extra details", () => {
    expect(toCarContent(listing, [], assetFor, uid).extra_details).toEqual([
      { _uid: "uid", component: "car-detail", label: "warranty", value: "2027" },
    ]);
  });

  it("uses the primary photo as cover and keeps the photo order", () => {
    const content = toCarContent(listing, ["b.jpg", "a.jpg"], assetFor, uid);
    expect(content.cover).toMatchObject({ id: 5, fieldtype: "asset" });
    expect(content.cover.filename).toMatch(/\/b\.jpg$/);
    expect(
      content.photos.map((photo: { filename: string }) => photo.filename.split("/").pop())
    ).toEqual(["b.jpg", "a.jpg"]);
  });
});

describe("homeContent", () => {
  it("picks the verified cars by uuid and links the button to /motors", () => {
    const carUuids = {
      "porsche-9921-turboswhite": "u1",
      "porsche-9912-turbo": "u2",
      "porsche-9911-turbos": "u3",
    };
    const content = homeContent({ carUuids, motorsUuid: "m" }, uid);
    expect(content.body.map((blok: { component: string }) => blok.component)).toEqual([
      "hero",
      "intro",
      "cars-section",
      "cars-section",
    ]);
    expect(content.body[2]).toMatchObject({ heading: "Gridwire Motors", limit: "2", cars: [] });
    expect(content.body[3]).toMatchObject({
      cars: ["u1", "u2", "u3"],
      layout: "three-columns",
      button_link: { id: "m", linktype: "story", cached_url: "motors/" },
    });
  });

  it("fails when a verified car is missing", () => {
    expect(() => homeContent({ carUuids: {}, motorsUuid: "m" }, uid)).toThrow(
      /porsche-9921-turboswhite/
    );
  });
});

describe("settingsContent", () => {
  it("links navigation and footer to the motors page", () => {
    const content = settingsContent({ motorsUuid: "m" }, uid);
    expect(content.nav_links[0]).toMatchObject({
      component: "nav-link",
      label: "MRI Motors",
      link: { id: "m", cached_url: "motors/" },
    });
    expect(content.footer_links[0].label).toBe("MRI Motors");
    expect(content.form_default_message).toContain("{car}");
  });
});
