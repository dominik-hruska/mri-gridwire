// Prints a signed Visual Editor query string, for testing draft access.
// Run: node --env-file=.env scripts/storyblok/sign-preview.mjs [storyId]
import { createHash } from "node:crypto";

const SPACE_ID = "268157";
const token = process.env.NUXT_STORYBLOK_PREVIEW_TOKEN;
if (!token) throw new Error("Missing NUXT_STORYBLOK_PREVIEW_TOKEN");

const timestamp = String(Math.floor(Date.now() / 1000));
const signature = createHash("sha1")
  .update(`${SPACE_ID}:${token}:${timestamp}`)
  .digest("hex");

console.log(
  new URLSearchParams({
    _storyblok: process.argv[2] ?? "0",
    "_storyblok_tk[space_id]": SPACE_ID,
    "_storyblok_tk[timestamp]": timestamp,
    "_storyblok_tk[token]": signature,
  }).toString()
);
