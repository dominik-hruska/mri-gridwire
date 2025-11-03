<template>
  <div>
    <div class="stack">
      <div>
        <Navbar />

        <HeroSection />
      </div>

      <CarItems />

      <!-- <Articles /> -->
      <MotorsportHero />
      <!-- <EventsList /> -->
      <Projects />
      <Footer />
    </div>
  </div>
</template>

<script lang="ts" setup>
import Navbar from "./components/Navbar.vue";
import Articles from "./components/Articles.vue";
import Projects from "./components/Projects.vue";
import Footer from "./components/Footer.vue";
import MotorsportHero from "./components/MotorsportHero.vue";
import EventsList from "./components/EventsList.vue";
import HeroSection from "./components/MarketPlace/HeroSection.vue";
import CarItems from "./components/MarketPlace/CarItems.vue";
</script>
