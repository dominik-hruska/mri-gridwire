import type {
  CarCardLabels,
  CarDetailLabels,
  CarListing,
  CarPhoto,
  StatPair,
} from "../types/car";
import type { CarContent, SbAsset, SbStory, SettingsContent } from "../types/storyblok";
import { toCarPhoto } from "./storyblokImage";

const pair = (label: string, value?: string): StatPair => ({
  label,
  value: (value ?? "").trim(),
});
const filled = (pairs: StatPair[]) => pairs.filter((item) => item.value);

/** Cover first, then the gallery in its order; the cover is not repeated. */
function orderedAssets(car: CarContent): SbAsset[] {
  const gallery = car.photos ?? [];
  const cover = car.cover;
  if (!cover?.filename) return gallery;
  return [cover, ...gallery.filter((asset) => asset.filename !== cover.filename)];
}

/** Car story → props of CarItems and CarDetail; labels come from settings. */
export function toCarListing(story: SbStory<CarContent>, labels: SettingsContent): CarListing {
  const car = story.content;
  const photos = orderedAssets(car)
    .map((asset, index) => toCarPhoto(asset, `${car.name} photo ${index + 1}`))
    .filter((photo) => photo !== null);

  return {
    slug: story.slug,
    name: car.name,
    price: car.price,
    subtitle: car.subtitle ?? "",
    location: car.location ?? "",
    about: car.about ?? "",
    summaryStats: filled([
      pair(labels.label_year, car.year),
      pair(labels.label_mileage, car.mileage),
      pair(labels.label_gearbox, car.gearbox),
      pair(labels.label_engine, car.displacement),
    ]),
    details: filled([
      pair(labels.label_year, car.year),
      pair(labels.label_displacement, car.displacement),
      pair(labels.label_gearbox, car.gearbox),
      pair(labels.label_fuel, car.fuel),
      pair(labels.label_drivetrain, car.drivetrain),
      pair(labels.label_exterior_color, car.exterior_color),
      pair(labels.label_interior, car.interior),
      pair(labels.label_owners, car.owners),
      pair(labels.label_service_history, car.service_history),
      pair(labels.label_vin, car.vin),
      pair(labels.label_price_czk, car.price_czk),
      pair(labels.label_vat, car.vat),
      ...(car.extra_details ?? []).map((detail) => pair(detail.label, detail.value)),
    ]),
    photos,
  };
}

/**
 * Picture a shared link to a page shows: the one set in settings, otherwise
 * the cover of the first car that has a photo.
 */
export function siteShareImage(settings: SettingsContent, cars: CarListing[]): CarPhoto | null {
  return (
    toCarPhoto(settings.share_image, settings.brand_name) ??
    cars.find((car) => car.photos.length)?.photos[0] ??
    null
  );
}

export function carCardLabels(settings: SettingsContent): CarCardLabels {
  return {
    detail: settings.label_detail_button,
    morePhotos: (settings.label_more_photos ?? "").trim(),
    viewPhotos: settings.label_view_photos,
  };
}

export function carDetailLabels(settings: SettingsContent): CarDetailLabels {
  return {
    brand: settings.brand_name,
    motors: settings.label_breadcrumb_motors,
    about: settings.label_about,
    details: settings.label_details,
    moreDetails: settings.label_more_details,
    lessDetails: settings.label_less_details,
    contactSeller: settings.label_contact_seller,
    viewPhotos: settings.label_view_photos,
    related: settings.label_related,
    card: carCardLabels(settings),
    form: {
      title: settings.form_title,
      name: settings.form_name,
      email: settings.form_email,
      message: settings.form_message,
      defaultMessage: settings.form_default_message,
      submit: settings.form_submit,
      sending: settings.form_sending,
      success: settings.form_success,
      error: settings.form_error,
    },
  };
}
