import type { ModuleOptions } from "@nuxt/fonts";

const fontsConfig: Partial<ModuleOptions> = {
  families: [
    {
      global: true,
      provider: "google",
      subsets: ["latin", "latin-ext"],
      name: "Audiowide",
      weights: [400],
      fallbacks: ["cursive", "sans-serif"],
    },
    {
      global: true,
      provider: "google",
      subsets: ["latin", "latin-ext"],
      name: "Poppins",
      weights: [400, 500, 600, 700],
      fallbacks: ["system-ui", "sans-serif"],
    },
  ],
};

export default fontsConfig;
