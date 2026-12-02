export default defineEventHandler(async (event) => {
  const client = useStoryblokClient();
  try {
    const cars = await client.getAll("cdn/stories", {
      version: resolveVersion(event),
      starts_with: "motors/",
      content_type: "car",
      sort_by: "first_published_at:desc",
      per_page: 100,
    });
    return { cars };
  } catch (error) {
    throw toHttpError(error);
  }
});
