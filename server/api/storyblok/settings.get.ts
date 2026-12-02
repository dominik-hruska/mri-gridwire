export default defineEventHandler(async (event) => {
  const client = useStoryblokClient();
  try {
    const { data } = await client.get("cdn/stories/settings", {
      version: resolveVersion(event),
    });
    return { story: data.story };
  } catch (error) {
    throw toHttpError(error);
  }
});
