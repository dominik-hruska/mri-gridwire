// Pure builders for the one-off Storyblok migration. No network access here,
// so the mapping is unit-tested in tests/storyblok-content.test.ts.
import { randomUUID } from "node:crypto";

const INTRO_TEXT =
  "As said, we are looking to build a portal that will integrate and connect all existing motorsport and car happenings and will unite and consolidate a lot of dispersed information into one place that people typically have a hard time finding - we love cars, motorsport and driving and honestly, all those things can seem a little distant or inaccessible or even exclusive. We would like to make them inclusive, easy to access and easy to find. From online overview of what's happening across Europe, to a beautiful garage where you can join us for a coffee or peek at some cars you'd like or aspire to buy, with an invite to a fun event, or some informative content as last but not least, that's what we are aiming to achieve with Gridwire.";

const VERIFIED_CARS = [
  "porsche-9921-turboswhite",
  "porsche-9912-turbo",
  "porsche-9911-turbos",
];

// carListings.json labels → car content fields
const SUMMARY_FIELDS = {
  year: "year",
  mileage: "mileage",
  gearbox: "gearbox",
  engine: "displacement",
};
const DETAIL_FIELDS = {
  year: "year",
  displacement: "displacement",
  gearbox: "gearbox",
  fuel: "fuel",
  drivetrain: "drivetrain",
  "exterior color": "exterior_color",
  interior: "interior",
  owners: "owners",
  "service history": "service_history",
  "vin suffix": "vin",
  "price czk": "price_czk",
  vat: "vat",
};

/** Grid photos first (grid order, deduplicated), then the rest by file name. */
export function orderPhotos(files, grid = []) {
  const sorted = [...files].sort((a, b) => a.localeCompare(b));
  const first = [...new Set(grid)].filter((file) => sorted.includes(file));
  return [...first, ...sorted.filter((file) => !first.includes(file))];
}

/** Asset field value as Storyblok stores it in story content. */
export function assetField(asset) {
  return {
    id: asset.id,
    filename: asset.filename,
    fieldtype: "asset",
    alt: "",
    name: "",
    title: "",
    focus: "",
    copyright: "",
  };
}

export function storyLink(uuid, cachedUrl) {
  return { id: uuid, url: "", linktype: "story", fieldtype: "multilink", cached_url: cachedUrl };
}

export function emptyLink() {
  return { id: "", url: "", linktype: "story", fieldtype: "multilink", cached_url: "" };
}

/**
 * Car story content from a carListings.json entry. `photoFiles` is the photo
 * order for the story; `assetFor(file)` returns the uploaded asset { id, filename }.
 */
export function toCarContent(listing, photoFiles, assetFor, uid = randomUUID) {
  const content = {
    component: "car",
    name: listing.name,
    price: listing.price,
    price_czk: "",
    vat: "",
    subtitle: listing.subtitle ?? "",
    location: listing.location ?? "",
    about: listing.about ?? "",
    year: "",
    mileage: "",
    gearbox: "",
    displacement: "",
    fuel: "",
    drivetrain: "",
    exterior_color: "",
    interior: "",
    owners: "",
    vin: "",
    service_history: "",
    extra_details: [],
    cover: listing.gallery.primary ? assetField(assetFor(listing.gallery.primary)) : null,
    photos: photoFiles.map((file) => assetField(assetFor(file))),
  };

  for (const { label, value } of listing.summaryStats) {
    const key = SUMMARY_FIELDS[label.toLowerCase()];
    if (key && !content[key]) content[key] = value;
  }

  for (const { label, value } of listing.details) {
    const key = DETAIL_FIELDS[label.toLowerCase()];
    if (!key) {
      content.extra_details.push({ _uid: uid(), component: "car-detail", label, value });
    } else if (!content[key]) {
      content[key] = value;
    }
  }

  return content;
}

export function motorsContent(uid = randomUUID) {
  return {
    component: "page",
    seo_title: "Motors",
    seo_description:
      "Beautiful cars that we'd love to buy and drive ourselves, found, listed and verified for you.",
    body: [
      {
        _uid: uid(),
        component: "cars-section",
        heading: "Verified MRI cars",
        heading_size: "medium",
        text: "Premium listings with verified history and quality documentation.",
        cars: [],
        limit: "",
        layout: "two-columns",
        button_label: "",
        button_link: emptyLink(),
      },
    ],
  };
}

export function homeContent({ carUuids, motorsUuid }, uid = randomUUID) {
  const verified = VERIFIED_CARS.map((slug) => {
    if (!carUuids[slug]) throw new Error(`Missing story uuid of ${slug}`);
    return carUuids[slug];
  });

  return {
    component: "page",
    seo_title: "",
    seo_description: "",
    body: [
      {
        _uid: uid(),
        component: "hero",
        title: "GRIDWIRE",
        subtitle: "Platform",
        note: "Under Construction! Please bear with us, while we are building the ultimate driving and motorsport portal.",
      },
      {
        _uid: uid(),
        component: "intro",
        text: INTRO_TEXT,
        heading:
          "While we work on that, let us entertain you with some nice cars in the mean time",
        heading_size: "medium",
      },
      {
        _uid: uid(),
        component: "cars-section",
        heading: "Gridwire Motors",
        heading_size: "large",
        text: "Beautiful cars that we'd love to buy and drive ourselves, found, listed and verified for you. From the ultimate peacocking garage queens to cars that you can really use as beaters, but were deeply loved and have a genuine soul.",
        cars: [],
        limit: "2",
        layout: "two-columns",
        button_label: "",
        button_link: emptyLink(),
      },
      {
        _uid: uid(),
        component: "cars-section",
        heading: "Verified MRI cars",
        heading_size: "medium",
        text: "",
        cars: verified,
        limit: "",
        layout: "three-columns",
        button_label: "Show more MRI Cars",
        button_link: storyLink(motorsUuid, "motors/"),
      },
    ],
  };
}

export function settingsContent({ motorsUuid }, uid = randomUUID) {
  const motorsLink = () => ({
    _uid: uid(),
    component: "nav-link",
    label: "MRI Motors",
    link: storyLink(motorsUuid, "motors/"),
  });

  return {
    component: "settings",
    brand_name: "Gridwire",
    default_title: "Gridwire – the ultimate driving and motorsport portal",
    default_description:
      "We are building the ultimate driving and motorsport portal. Meanwhile, browse beautiful cars found, listed and verified for you.",
    nav_links: [motorsLink()],
    marquee_text: "WORLD OF MOTORSPORT",
    phone_label: "Phone",
    phone: "+420 630 777 777",
    email_label: "E-mail",
    email: "gridwire@gridwire.com",
    contact_note: "Got a question? Contact us.",
    footer_links: [motorsLink()],
    back_to_top: "back to top",
    label_detail_button: "Detail",
    label_about: "About this car",
    label_details: "Car details",
    label_more_details: "View more details",
    label_less_details: "Hide details",
    label_contact_seller: "contact seller",
    label_view_photos: "view all {count} photos",
    label_related: "You may also like",
    label_breadcrumb_motors: "motors",
    label_year: "year",
    label_mileage: "mileage",
    label_gearbox: "gearbox",
    label_engine: "engine",
    label_displacement: "displacement",
    label_fuel: "fuel",
    label_drivetrain: "drivetrain",
    label_exterior_color: "exterior color",
    label_interior: "interior",
    label_owners: "owners",
    label_service_history: "service history",
    label_vin: "vin suffix",
    label_price_czk: "price CZK",
    label_vat: "VAT",
    form_title: "Contact seller",
    form_name: "Name",
    form_email: "E-mail",
    form_message: "Message",
    form_default_message: "Hi, I'm interested in {car}. Is it still available?",
    form_submit: "send message",
    form_sending: "sending…",
    form_success: "Sent.",
    form_error: "Something went wrong. Please try again.",
    not_found_title: "Page not found.",
    not_found_link: "Back to homepage",
  };
}
