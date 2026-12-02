// One-off migration of the current site content into Storyblok.
// Run: node --env-file=.env scripts/storyblok/migrate.mjs
// Safe to re-run: stories are matched by slug and updated, photos already in
// a car's asset folder are reused.
import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { mapi } from "./lib/mapi.mjs";
import {
  homeContent,
  motorsContent,
  orderPhotos,
  settingsContent,
  toCarContent,
} from "./lib/content.mjs";

const ROOT = path.resolve(import.meta.dirname, "../..");
const IMAGES_DIR = path.join(ROOT, "app/assets/images");
const listings = JSON.parse(
  await readFile(path.join(ROOT, "app/data/carListings.json"), "utf8")
);

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
// Storyblok may change case or separators of uploaded file names.
const sameFile = (url, file) => {
  const normalize = (name) => name.toLowerCase().replace(/[^a-z0-9.]/g, "");
  return normalize(url.split("/").pop()) === normalize(file);
};

async function ensureAssetFolder(name) {
  const { asset_folders: folders } = await mapi("GET", "/asset_folders/");
  const existing = folders.find((folder) => folder.name === name && !folder.parent_id);
  if (existing) return existing.id;
  const { asset_folder: created } = await mapi("POST", "/asset_folders/", {
    asset_folder: { name },
  });
  return created.id;
}

async function uploadPhoto(folderId, filePath, size) {
  const fileName = path.basename(filePath);
  const signed = await mapi("POST", "/assets/", {
    filename: fileName,
    size,
    asset_folder_id: folderId,
    validate_upload: 1,
  });

  const form = new FormData();
  for (const [key, value] of Object.entries(signed.fields)) form.append(key, value);
  form.append("file", new Blob([await readFile(filePath)], { type: "image/jpeg" }), fileName);
  const upload = await fetch(signed.post_url, { method: "POST", body: form });
  if (!upload.ok) {
    throw new Error(`Upload of ${fileName} failed with ${upload.status}: ${await upload.text()}`);
  }

  await mapi("GET", `/assets/${signed.id}/finish_upload`);
  const result = await mapi("GET", `/assets/${signed.id}`);
  const asset = result.asset ?? result;
  return { id: asset.id, filename: asset.filename };
}

/** Uploads (or reuses) all photos of a car; returns its files and file → asset. */
async function uploadCarPhotos(listing) {
  const folder = listing.gallery.folder;
  const files = (await readdir(path.join(IMAGES_DIR, folder))).filter((file) =>
    /\.(jpe?g|png|webp)$/i.test(file)
  );
  const folderId = await ensureAssetFolder(listing.slug);
  const { assets: existing } = await mapi(
    "GET",
    `/assets/?in_folder=${folderId}&per_page=100`
  );
  const size = `${listing.gallery.width ?? 2048}x${listing.gallery.height ?? 1365}`;

  const assets = new Map();
  for (const file of files) {
    const found = existing.find((asset) => sameFile(asset.filename, file));
    assets.set(
      file,
      found
        ? { id: found.id, filename: found.filename }
        : await uploadPhoto(folderId, path.join(IMAGES_DIR, folder, file), size)
    );
  }
  console.log(`photos   ${listing.slug}: ${files.length}`);
  return { files, assets };
}

async function findStory(fullSlug) {
  const { stories } = await mapi(
    "GET",
    `/stories/?with_slug=${encodeURIComponent(fullSlug)}`
  );
  return stories[0] ?? null;
}

async function saveStory(existing, story, publish = true) {
  const body = { story, publish: publish ? 1 : 0 };
  const { story: saved } = existing
    ? await mapi("PUT", `/stories/${existing.id}`, { ...body, force_update: 1 })
    : await mapi("POST", "/stories/", body);
  console.log(`${existing ? "updated" : "created"}  ${saved.full_slug}`);
  return saved;
}

// 1. Photos
const photos = new Map();
for (const listing of listings) {
  photos.set(listing.slug, await uploadCarPhotos(listing));
}

// 2. Motors folder and its start page (the /motors listing)
const folder = await saveStory(
  await findStory("motors"),
  { name: "Motors", slug: "motors", is_folder: true, default_root: "car" },
  false
);
const { stories: inFolder } = await mapi("GET", `/stories/?with_parent=${folder.id}`);
const motors = await saveStory(inFolder.find((story) => story.is_startpage) ?? null, {
  name: "Motors",
  slug: "index",
  parent_id: folder.id,
  is_startpage: true,
  content: motorsContent(),
});

// 3. Site-wide texts; the real path "/" previews them on the homepage
await saveStory(await findStory("settings"), {
  name: "Settings",
  slug: "settings",
  path: "/",
  content: settingsContent({ motorsUuid: motors.uuid }),
});

// 4. Cars. The site lists them by first_published_at desc, so the first car
//    of carListings.json is published last.
const carUuids = {};
for (const listing of [...listings].reverse()) {
  const { files, assets } = photos.get(listing.slug);
  const content = toCarContent(
    listing,
    orderPhotos(files, listing.gallery.grid),
    (file) => assets.get(file)
  );
  const car = await saveStory(await findStory(`motors/${listing.slug}`), {
    name: listing.name,
    slug: listing.slug,
    parent_id: folder.id,
    content,
  });
  carUuids[listing.slug] = car.uuid;
  await sleep(1100); // distinct first_published_at per car
}

// 5. Homepage (replaces the demo "home" story)
await saveStory(await findStory("home"), {
  name: "Home",
  slug: "home",
  path: "/",
  content: homeContent({ carUuids, motorsUuid: motors.uuid }),
});

console.log("done");
