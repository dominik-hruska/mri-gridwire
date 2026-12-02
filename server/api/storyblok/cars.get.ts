export default defineEventHandler(async (event) => {
  const client = useStoryblokClient();
  try {
    const cars = await client.getAll("cdn/stories", {
      version: resolveVersion(event),
      starts_with: "motors/",
      content_type: "car",
      // Same order as the Motors folder in Storyblok (editors drag & drop it).
      // New stories get a lower position, so a new car shows up on top.
      sort_by: "position:asc",
    });
    return { cars };
  } catch (error) {
    throw toHttpError(error);
  }
});
