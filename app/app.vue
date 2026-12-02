<template>
  <div>
    <Navbar v-if="settings" :brand="settings.brand_name" :links="navLinks" />

    <NuxtPage />

    <Footer
      v-if="settings"
      :brand="settings.brand_name"
      :marquee-text="settings.marquee_text"
      :phone-label="settings.phone_label"
      :phone="settings.phone"
      :email-label="settings.email_label"
      :email="settings.email"
      :contact-note="settings.contact_note"
      :links="footerLinks"
      :back-to-top="settings.back_to_top" />
  </div>
</template>

<script lang="ts" setup>
import { computed } from "vue";
import Navbar from "~/components/Navbar.vue";
import type { NavLinkBlok } from "~/types/storyblok";
import type { SiteLink } from "~/types/site";

const { data: settingsData } = await useSettingsFetch();
useStoryblokLive(settingsData);
const settings = useSettings();

const toLinks = (links: NavLinkBlok[] = []): SiteLink[] =>
  links
    .map((link) => ({ label: link.label, to: resolveLink(link.link) }))
    .filter((link) => link.to);

const navLinks = computed(() => toLinks(settings.value?.nav_links));
const footerLinks = computed(() => toLinks(settings.value?.footer_links));

useHead({
  htmlAttrs: { lang: "en" },
  titleTemplate: (title) => {
    const brand = settings.value?.brand_name || "Gridwire";
    return title ? `${title} · ${brand}` : settings.value?.default_title || brand;
  },
});

useSeoMeta({
  description: () => settings.value?.default_description,
  ogSiteName: () => settings.value?.brand_name,
  ogType: "website",
});
</script>
