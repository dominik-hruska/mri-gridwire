import fonts from "./app/config/fonts";

// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: "2025-07-15",
  devtools: { enabled: true },
  runtimeConfig: {
    public: {
      contactFormEndpoint: process.env.NUXT_PUBLIC_CONTACT_FORM_ENDPOINT ?? "",
      contactFormToken: process.env.NUXT_PUBLIC_CONTACT_FORM_TOKEN ?? "",
    },
  },

  devServer: {
    // Bind to all interfaces so custom hostnames like bs-local.com work during dev.
    host: "0.0.0.0",
  },

  modules: ["@nuxt/fonts"],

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
