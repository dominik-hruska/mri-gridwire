export interface StatPair {
  label: string;
  value: string;
}

export interface CarListingGallery {
  /** Folder inside assets/images with all photos of the car. */
  folder: string;
  /** Cover photo used on cards. */
  primary?: string;
  /** Photos shown in the detail page grid (first one is the big tile). */
  grid?: string[];
  /** Default photo size; the real size is corrected once the photo loads. */
  width?: number;
  height?: number;
}

export interface CarListing {
  slug: string;
  name: string;
  price: string;
  subtitle: string;
  location: string;
  about: string;
  summaryStats: StatPair[];
  details: StatPair[];
  gallery: CarListingGallery;
}
