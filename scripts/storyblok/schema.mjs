// Storyblok components (schema as code). Apply with:
//   node --env-file=.env scripts/storyblok/push-schema.mjs
// Field keys are the names the app reads (see app/types/storyblok.ts).

let position = 0;
const field = (type, displayName, extra = {}) => ({
  type,
  display_name: displayName,
  pos: position++,
  ...extra,
});
const text = (displayName, extra) => field("text", displayName, extra);
const textarea = (displayName, extra) => field("textarea", displayName, extra);
const tab = (displayName, keys) => field("tab", displayName, { keys });
const bloks = (displayName, allowed) =>
  field("bloks", displayName, {
    restrict_components: true,
    component_whitelist: allowed,
  });
const option = (displayName, options, defaultValue) =>
  field("option", displayName, {
    options,
    default_value: defaultValue,
    exclude_empty_option: true,
  });
const headingSize = () =>
  option(
    "Heading size",
    [
      { name: "Large", value: "large" },
      { name: "Medium", value: "medium" },
    ],
    "medium"
  );
const textFields = (entries) =>
  Object.fromEntries(
    Object.entries(entries).map(([key, displayName]) => [key, text(displayName)])
  );

const CAR_SPEC_FIELDS = {
  year: "Year",
  mileage: "Mileage",
  gearbox: "Gearbox",
  displacement: "Engine / displacement",
  fuel: "Fuel",
  drivetrain: "Drivetrain",
  exterior_color: "Exterior color",
  interior: "Interior",
  owners: "Owners",
  vin: "VIN",
};

const CAR_DETAIL_LABELS = {
  label_detail_button: "Card button",
  label_about: "About heading",
  label_details: "Details heading",
  label_more_details: "Show more details",
  label_less_details: "Hide details",
  label_contact_seller: "Contact seller button",
  label_view_photos: "View photos button ({count} = number of photos)",
  label_more_photos: "Card: more photos button ({count} = photos not shown on the card)",
  label_related: "Related cars heading",
  label_breadcrumb_motors: "Breadcrumb to the car list",
  label_year: "Label: year",
  label_mileage: "Label: mileage",
  label_gearbox: "Label: gearbox",
  label_engine: "Label: engine (summary)",
  label_displacement: "Label: displacement",
  label_fuel: "Label: fuel",
  label_drivetrain: "Label: drivetrain",
  label_exterior_color: "Label: exterior color",
  label_interior: "Label: interior",
  label_owners: "Label: owners",
  label_service_history: "Label: service history",
  label_vin: "Label: VIN",
  label_price_czk: "Label: price CZK",
  label_vat: "Label: VAT",
};

const FORM_LABELS = {
  form_title: "Title",
  form_name: "Name label",
  form_email: "E-mail label",
  form_message: "Message label",
  form_default_message: "Default message ({car} = car name)",
  form_submit: "Submit button",
  form_sending: "Sending state",
  form_success: "Success message",
  form_error: "Error message",
};

export const components = [
  {
    name: "page",
    display_name: "Page",
    is_root: true,
    is_nestable: false,
    schema: {
      body: bloks("Sections", ["hero", "intro", "cars-section"]),
      seo_title: text("SEO title (empty = default)"),
      seo_description: textarea("SEO description (empty = default)"),
    },
  },
  {
    name: "hero",
    display_name: "Hero",
    is_root: false,
    is_nestable: true,
    schema: {
      title: text("Title", { required: true }),
      subtitle: text("Subtitle"),
      note: textarea("Note"),
    },
  },
  {
    name: "intro",
    display_name: "Intro",
    is_root: false,
    is_nestable: true,
    schema: {
      text: textarea("Text"),
      heading: text("Heading (lights up on scroll)"),
      heading_size: headingSize(),
    },
  },
  {
    name: "cars-section",
    display_name: "Cars section",
    is_root: false,
    is_nestable: true,
    schema: {
      heading: text("Heading", { required: true }),
      heading_size: headingSize(),
      text: textarea("Text"),
      cars: field("options", "Cars (empty = all cars in the Motors folder order)", {
        source: "internal_stories",
        folder_slug: "motors/",
        filter_content_type: ["car"],
      }),
      limit: field("number", "Max number of cars (empty = no limit)"),
      layout: option(
        "Layout",
        [
          { name: "Two columns", value: "two-columns" },
          { name: "Three columns", value: "three-columns" },
        ],
        "two-columns"
      ),
      button_label: text("Button label"),
      button_link: field("multilink", "Button link"),
    },
  },
  {
    name: "car",
    display_name: "Car",
    is_root: true,
    is_nestable: false,
    schema: {
      name: text("Name", { required: true }),
      price: text("Price (e.g. 185 000 €)", { required: true }),
      price_czk: text("Price CZK"),
      vat: text("VAT (Yes / No)"),
      subtitle: text("Subtitle"),
      location: text("Location"),
      about: textarea("About this car"),
      "tab-specs": tab("Specs", [
        ...Object.keys(CAR_SPEC_FIELDS),
        "service_history",
        "extra_details",
      ]),
      ...textFields(CAR_SPEC_FIELDS),
      service_history: textarea("Service history"),
      extra_details: bloks("Extra details", ["car-detail"]),
      "tab-photos": tab("Photos", ["cover", "photos"]),
      cover: field("asset", "Cover photo, shown first (empty = first photo)", {
        filetypes: ["images"],
      }),
      photos: field(
        "multiasset",
        "Photos (the cover and the next 4 are shown on the detail page)",
        { filetypes: ["images"] }
      ),
    },
  },
  {
    name: "car-detail",
    display_name: "Car detail",
    is_root: false,
    is_nestable: true,
    schema: {
      label: text("Label", { required: true }),
      value: text("Value", { required: true }),
    },
  },
  {
    name: "nav-link",
    display_name: "Link",
    is_root: false,
    is_nestable: true,
    schema: {
      label: text("Label", { required: true }),
      link: field("multilink", "Link"),
    },
  },
  {
    name: "settings",
    display_name: "Settings",
    is_root: true,
    is_nestable: false,
    schema: {
      brand_name: text("Brand name"),
      default_title: text("Default page title"),
      default_description: textarea("Default page description"),
      share_image: field(
        "asset",
        "Share image of pages, cropped to 1200×630 (empty = cover of the first car)",
        { filetypes: ["images"] }
      ),
      "tab-navigation": tab("Navigation", ["nav_links"]),
      nav_links: bloks("Navigation links", ["nav-link"]),
      "tab-footer": tab("Footer", [
        "marquee_text",
        "phone_label",
        "phone",
        "email_label",
        "email",
        "contact_note",
        "footer_links",
        "back_to_top",
      ]),
      ...textFields({
        marquee_text: "Banner text",
        phone_label: "Phone label",
        phone: "Phone",
        email_label: "E-mail label",
        email: "E-mail",
        contact_note: "Contact note",
      }),
      footer_links: bloks("Footer links", ["nav-link"]),
      back_to_top: text("Back to top"),
      "tab-car-detail": tab("Car detail", Object.keys(CAR_DETAIL_LABELS)),
      ...textFields(CAR_DETAIL_LABELS),
      "tab-contact-form": tab("Contact form", Object.keys(FORM_LABELS)),
      ...textFields(FORM_LABELS),
      "tab-not-found": tab("Not found page", ["not_found_title", "not_found_link"]),
      ...textFields({
        not_found_title: "Title",
        not_found_link: "Link back home",
      }),
    },
  },
];
