import fonts from "./app/config/fonts";

// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: "2025-07-15",
  devtools: { enabled: true },

  runtimeConfig: {
    contactRecipient: process.env.CONTACT_RECIPIENT ?? "",
    smtpHost: process.env.SMTP_HOST ?? "",
    smtpPort: Number(process.env.SMTP_PORT ?? 587),
    smtpUser: process.env.SMTP_USER ?? "",
    smtpPass: process.env.SMTP_PASS ?? "",
    smtpFrom: process.env.SMTP_FROM ?? "",
    smtpSecure: process.env.SMTP_SECURE ?? "",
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
