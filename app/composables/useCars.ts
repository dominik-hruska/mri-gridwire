import { computed } from "vue";
import type { CarListing } from "~/types/car";
import type { CarContent, SbStory } from "~/types/storyblok";

/** All cars in the Storyblok folder order, mapped for the presentational components. */
export async function useCars() {
  const { query } = useStoryblokEditor();
  const settings = useSettings();
  const { data, error } = await useFetch<{ cars: SbStory<CarContent>[] }>(
    "/api/storyblok/cars",
    { key: "storyblok-cars", query }
  );
  if (error.value) {
    throw createError({
      statusCode: error.value.statusCode ?? 502,
      statusMessage: error.value.statusMessage ?? "Storyblok request failed",
      fatal: true,
    });
  }

  return computed<CarListing[]>(() => {
    const labels = settings.value;
    if (!labels) return [];
    return (data.value?.cars ?? []).map((car) => toCarListing(car, labels));
  });
}
