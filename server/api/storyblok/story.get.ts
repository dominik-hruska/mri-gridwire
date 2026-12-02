export default defineEventHandler(async (event) => {
  const slug = normalizeSlug(String(getQuery(event).slug ?? ""));
  if (!slug) throw createError({ statusCode: 404, statusMessage: "Page not found" });

  const client = useStoryblokClient();
  try {
    const { data } = await client.get(`cdn/stories/${slug}`, {
      version: resolveVersion(event),
      resolve_relations: "cars-section.cars",
    });
    return { story: data.story };
  } catch (error) {
    throw toHttpError(error);
  }
});
