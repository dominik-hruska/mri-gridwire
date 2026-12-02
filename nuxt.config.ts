import fonts from "./app/config/fonts";

// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: "2025-07-15",
  devtools: { enabled: true },
  runtimeConfig: {
    // Server-only Storyblok preview token, set at runtime through
    // NUXT_STORYBLOK_PREVIEW_TOKEN. Keep the default empty so the token never
    // ends up in the build output (Netlify secret scanning fails the build).
    storyblokPreviewToken: "",
    public: {
      contactFormEndpoint: process.env.NUXT_PUBLIC_CONTACT_FORM_ENDPOINT ?? "",
      contactFormToken: process.env.NUXT_PUBLIC_CONTACT_FORM_TOKEN ?? "",
    },
  },

  devServer: {
    // Bind to all interfaces so custom hostnames like bs-local.com work during dev.
    host: "0.0.0.0",
  },

  modules: ["@nuxt/fonts", "@storyblok/nuxt"],

  storyblok: {
    // Content is fetched by server/api/storyblok/*. The module only provides
    // StoryblokComponent, v-editable and the Visual Editor bridge;
    // enableServerClient keeps the public runtime config token-free.
    enableServerClient: true,
    componentsDir: "~/storyblok",
  },

  hooks: {
    // Car photos are imported via import.meta.glob, so Nuxt would add a
    // prefetch hint for every photo of every car on every page. Drop them;
    // photos are loaded only when actually shown.
    "build:manifest": (manifest) => {
      for (const chunk of Object.values(manifest)) {
        chunk.assets = chunk.assets?.filter(
          (asset) => !/\.(jpe?g|png|webp|avif)$/i.test(asset)
        );
      }
    },
  },

  css: ["@/assets/scss/main.scss"],

  fonts: {
    ...fonts,
  },

  vite: {
    css: {
      preprocessorOptions: {
        scss: {
          additionalData: (source: string, filename: string) => {
            const normalized = filename.replace(/\\/g, "/");
            const skip =
              normalized.endsWith("/assets/scss/_functions.scss") ||
              normalized.endsWith("/assets/scss/_globals.scss") ||
              normalized.endsWith("/assets/scss/_variables.scss");

            return skip
              ? source
              : `@use "@/assets/scss/globals" as *;\n${source}`;
          },
          quietDeps: true,
          silenceDeprecations: ["import"],
        },
      },
    },
  },
});
