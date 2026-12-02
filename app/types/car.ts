// Props of the presentational car components (independent of Storyblok).

export interface StatPair {
  label: string;
  value: string;
}

export interface CarPhoto {
  /** Original image URL. */
  url: string;
  width: number;
  height: number;
  alt: string;
}

export interface CarListing {
  slug: string;
  name: string;
  price: string;
  subtitle: string;
  location: string;
  about: string;
  /** Tiles on the detail page and facts on the cards. */
  summaryStats: StatPair[];
  /** "Car details" list on the detail page. */
  details: StatPair[];
  cover: CarPhoto | null;
  /** In display order; the first 5 form the detail page grid. */
  photos: CarPhoto[];
}

export interface ContactFormLabels {
  title: string;
  name: string;
  email: string;
  message: string;
  /** Contains "{car}". */
  defaultMessage: string;
  submit: string;
  sending: string;
  success: string;
  error: string;
}

export interface CarDetailLabels {
  brand: string;
  motors: string;
  about: string;
  details: string;
  moreDetails: string;
  lessDetails: string;
  contactSeller: string;
  /** Contains "{count}". */
  viewPhotos: string;
  related: string;
  detailButton: string;
  form: ContactFormLabels;
}
