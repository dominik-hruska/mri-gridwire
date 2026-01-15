export interface StatPair {
  label: string;
  value: string;
}

export interface CarListingGalleryImage {
  id?: string;
  file: string;
  alt?: string;
  width?: number;
  height?: number;
  thumb?: string;
}

export interface CarListingGallery {
  folder?: string;
  grid?: string[];
  all?: CarListingGalleryImage[];
  width?: number;
  height?: number;
  primary?: string;
}

export interface CarListing {
  slug: string;
  name: string;
  price: string;
  subtitle: string;
  location: string;
  breadcrumbs?: string[];
  about: string;
  summaryStats: StatPair[];
  details: StatPair[];
  gallery: CarListingGallery;
}
