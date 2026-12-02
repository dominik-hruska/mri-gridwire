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

  app: {
    head: {
      link: [
        // The .ico is for browsers that only look for /favicon.ico; "sizes"
        // makes the others prefer the SVG.
        { rel: "icon", href: "/favicon.ico", sizes: "32x32" },
        { rel: "icon", href: "/favicon.svg", type: "image/svg+xml" },
        { rel: "apple-touch-icon", href: "/apple-touch-icon.png" },
      ],
    },
  },

  modules: ["@nuxt/fonts", "@storyblok/nuxt"],

  storyblok: {
    // Content is fetched by server/api/storyblok/*. The module only provides
    // StoryblokComponent, v-editable and the Visual Editor bridge;
    // enableServerClient keeps the public runtime config token-free.
    enableServerClient: true,
    componentsDir: "~/storyblok",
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
