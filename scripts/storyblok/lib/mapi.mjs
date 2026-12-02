// Minimal Storyblok Management API client for the one-off scripts.
// The Starter plan allows 3 requests per second, so requests are spaced out
// and 429/5xx responses are retried with exponential backoff.

export const SPACE_ID = 268157;

const BASE_URL = `https://mapi.storyblok.com/v1/spaces/${SPACE_ID}`;
const MIN_INTERVAL_MS = 350;
const MAX_RETRIES = 6;

const token = process.env.STORYBLOK_PERSONAL_ACCESS_TOKEN;
if (!token) {
  console.error(
    "Missing STORYBLOK_PERSONAL_ACCESS_TOKEN. Run with: node --env-file=.env <script>"
  );
  process.exit(1);
}

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
let lastRequestAt = 0;

async function throttle() {
  const wait = lastRequestAt + MIN_INTERVAL_MS - Date.now();
  if (wait > 0) await sleep(wait);
  lastRequestAt = Date.now();
}

/** Calls the Management API; `path` is relative to the space ("" = the space). */
export async function mapi(method, path, body) {
  for (let attempt = 0; ; attempt++) {
    await throttle();
    const response = await fetch(`${BASE_URL}${path}`, {
      method,
      headers: { Authorization: token, "Content-Type": "application/json" },
      body: body === undefined ? undefined : JSON.stringify(body),
    });

    const retryable = response.status === 429 || response.status >= 500;
    if (retryable && attempt < MAX_RETRIES) {
      await sleep(500 * 2 ** attempt);
      continue;
    }

    const text = await response.text();
    if (!response.ok) {
      throw new Error(`${method} ${path} failed with ${response.status}: ${text}`);
    }
    return text ? JSON.parse(text) : null;
  }
}
