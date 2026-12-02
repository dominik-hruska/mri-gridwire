// Prints what the site reads from Storyblok (published content).
// Run: node --env-file=.env scripts/storyblok/check-content.mjs
const token = process.env.NUXT_STORYBLOK_PREVIEW_TOKEN;
if (!token) throw new Error("Missing NUXT_STORYBLOK_PREVIEW_TOKEN");

async function cdn(path, params = {}) {
  const url = new URL(`https://api.storyblok.com/v2/cdn/${path}`);
  for (const [key, value] of Object.entries({ token, version: "published", ...params })) {
    url.searchParams.set(key, String(value));
  }
  const response = await fetch(url);
  if (!response.ok) throw new Error(`${path} → ${response.status}`);
  return response.json();
}

const { story: settings } = await cdn("stories/settings");
console.log(
  "settings:",
  settings.content.brand_name,
  "| nav:",
  settings.content.nav_links.map((link) => link.label).join(", ")
);

const { story: home } = await cdn("stories/home");
console.log("home body:", home.content.body.map((blok) => blok.component).join(", "));

const { story: motors } = await cdn("stories/motors");
console.log("motors page:", motors.full_slug, "|", motors.content.component);

const { stories: cars } = await cdn("stories", {
  starts_with: "motors/",
  content_type: "car",
  sort_by: "first_published_at:desc",
  per_page: 100,
});
for (const car of cars) {
  console.log(
    "car:",
    car.slug,
    "| photos:",
    car.content.photos.length,
    "| cover:",
    Boolean(car.content.cover?.filename)
  );
}
