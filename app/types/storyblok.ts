// Storyblok content used by the site (schema: scripts/storyblok/schema.mjs).

export interface SbBlok {
  _uid: string;
  component: string;
  /** Present in draft content only; read by v-editable. */
  _editable?: string;
}

/**
 * A blok as <StoryblokComponent :blok> takes it: the component's own type has
 * an index signature, which the interfaces here deliberately lack (a mistyped
 * field name should stay a type error).
 */
export type RenderableBlok = SbBlok &
  Record<string, string | number | object | boolean | undefined>;

export interface SbAsset {
  id: number | null;
  filename: string;
  alt?: string | null;
}

export interface SbMultilink {
  id?: string;
  linktype?: "story" | "url" | "email" | "asset";
  url?: string;
  cached_url?: string;
  email?: string;
  story?: { full_slug: string };
}

export interface SbStory<C extends SbBlok = SbBlok> {
  id: number;
  uuid: string;
  name: string;
  slug: string;
  full_slug: string;
  first_published_at?: string | null;
  content: C;
}

export type HeadingSize = "large" | "medium";

export interface HeroBlok extends SbBlok {
  component: "hero";
  title: string;
  subtitle?: string;
  note?: string;
}

export interface IntroBlok extends SbBlok {
  component: "intro";
  text?: string;
  heading?: string;
  heading_size?: HeadingSize | "";
}

export interface CarDetailBlok extends SbBlok {
  component: "car-detail";
  label: string;
  value: string;
}

export interface CarContent extends SbBlok {
  component: "car";
  name: string;
  price: string;
  price_czk?: string;
  vat?: string;
  subtitle?: string;
  location?: string;
  about?: string;
  year?: string;
  mileage?: string;
  gearbox?: string;
  displacement?: string;
  fuel?: string;
  drivetrain?: string;
  exterior_color?: string;
  interior?: string;
  owners?: string;
  vin?: string;
  service_history?: string;
  extra_details?: CarDetailBlok[];
  cover?: SbAsset | null;
  photos?: SbAsset[];
}

export interface CarsSectionBlok extends SbBlok {
  component: "cars-section";
  heading: string;
  heading_size?: HeadingSize | "";
  text?: string;
  /** Resolved car stories; a UUID string when the car no longer exists. */
  cars?: (SbStory<CarContent> | string)[];
  limit?: string | number;
  layout?: "two-columns" | "three-columns" | "";
  button_label?: string;
  button_link?: SbMultilink;
}

export interface PageContent extends SbBlok {
  component: "page";
  body?: (HeroBlok | IntroBlok | CarsSectionBlok)[];
  seo_title?: string;
  seo_description?: string;
}

export interface NavLinkBlok extends SbBlok {
  component: "nav-link";
  label: string;
  link?: SbMultilink;
}

export interface SettingsContent extends SbBlok {
  component: "settings";
  brand_name: string;
  default_title: string;
  default_description: string;
  /** Picture a shared link to a page shows; empty = cover of the first car. */
  share_image?: SbAsset | null;
  nav_links?: NavLinkBlok[];
  marquee_text: string;
  phone_label: string;
  phone: string;
  email_label: string;
  email: string;
  contact_note: string;
  footer_links?: NavLinkBlok[];
  back_to_top: string;
  label_detail_button: string;
  label_about: string;
  label_details: string;
  label_more_details: string;
  label_less_details: string;
  label_contact_seller: string;
  label_view_photos: string;
  /** Added later; empty until it is filled in Storyblok. */
  label_more_photos?: string;
  label_related: string;
  label_breadcrumb_motors: string;
  label_year: string;
  label_mileage: string;
  label_gearbox: string;
  label_engine: string;
  label_displacement: string;
  label_fuel: string;
  label_drivetrain: string;
  label_exterior_color: string;
  label_interior: string;
  label_owners: string;
  label_service_history: string;
  label_vin: string;
  label_price_czk: string;
  label_vat: string;
  form_title: string;
  form_name: string;
  form_email: string;
  form_message: string;
  form_default_message: string;
  form_submit: string;
  form_sending: string;
  form_success: string;
  form_error: string;
  not_found_title: string;
  not_found_link: string;
}
