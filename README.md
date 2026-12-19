# MRI Gridwire

Website of Gridwire with the MRI Motors car listings. Built with Nuxt 4 (Vue 3,
TypeScript, SCSS); all content comes from Storyblok. Production runs on Netlify
at https://mri-gridwire.netlify.app.

## Setup

Requires Node.js and Yarn 1 (`packageManager` in `package.json`).

```bash
yarn install
```

Create `.env` in the project root:

| Variable | Needed for |
| --- | --- |
| `NUXT_STORYBLOK_PREVIEW_TOKEN` | Reading content. Server-side only; the site returns 500 without it. |
| `NUXT_PUBLIC_CONTACT_FORM_ENDPOINT` | Contact form on the car detail page. |
| `NUXT_PUBLIC_CONTACT_FORM_TOKEN` | Contact form on the car detail page. |
| `STORYBLOK_PERSONAL_ACCESS_TOKEN` | Only the scripts that write to Storyblok (see below). |

## Commands

| Command | What it does |
| --- | --- |
| `yarn dev` | Dev server on http://localhost:3000. Shows draft content. |
| `yarn dev:https` | The same over HTTPS, for the Storyblok Visual Editor. |
| `yarn build` | Production build. |
| `yarn preview` | Serves the production build locally. |
| `yarn test` | Unit tests (Vitest) for the helpers in `app/utils` and `server/utils`. |
| `yarn typecheck` | Type check of the whole project (`vue-tsc`). |

On Windows the commands go through `scripts/normalize-cwd.mjs`, which upper-cases
the drive letter; with a lowercase one Nuxt and Vitest load modules twice.

## Content (Storyblok)

- `settings` – site-wide texts: navigation, footer, labels of the car pages and
  of the contact form. Also the image a shared link to a page shows; while it
  is empty, pages use the cover of the first car. A car page always shares its
  own cover.
- `home`, `motors` and other pages – a `page` made of sections (`hero`, `intro`,
  `cars-section`).
- `motors/*` – one `car` story per car. The order of the folder is the order on
  the site. The cover photo comes first in the card gallery and on the detail
  page.

The browser never talks to Storyblok directly. Pages load content through
`server/api/storyblok/*`, so the token stays on the server. Production reads
published content; the dev server and verified Visual Editor requests read
drafts.

The component schema lives in code, in `scripts/storyblok/schema.mjs`. Field
keys there are the names the app reads (`app/types/storyblok.ts`).

```bash
# What the site reads from Storyblok (published content)
node --env-file=.env scripts/storyblok/check-content.mjs

# Apply schema.mjs to the space – overwrites the component definitions there
node --env-file=.env scripts/storyblok/push-schema.mjs

# Set the Visual Editor preview URLs of the space
node --env-file=.env scripts/storyblok/configure-space.mjs

# Print a signed Visual Editor query string, to test draft access
node --env-file=.env scripts/storyblok/sign-preview.mjs
```

## Where things are

| Path | Contents |
| --- | --- |
| `app/storyblok/` | One component per Storyblok component; maps content to the components below. |
| `app/components/` | Presentational components, independent of Storyblok. |
| `app/utils/` | Pure helpers (content mapping, image URLs, gallery logic), covered by `tests/`. |
| `app/assets/scss/` | Design tokens (`_variables.scss`), mixins and global styles. |
| `server/api/storyblok/` | The API the pages read content from. |
| `scripts/storyblok/` | One-off scripts for the Storyblok space. |

## Deployment

Netlify builds and deploys `master` on every push. `NUXT_STORYBLOK_PREVIEW_TOKEN`
and the contact form variables must be set in the Netlify environment.

---

© Dominik Hruška. All rights reserved. The Gridwire and MRI Motors brands, copy and photos belong to their owners.
