
import React from "react";

import HomeHero from "../api/components/HomeHero";
import CollectionStats from "../api/components/CollectionStats";
import FeaturedCards from "../api/components/FeaturedCards";
import AboutCollector from "../api/components/AboutCollector";

function HomePage() {
  return (
    <main className="home-page">

      {/* Nyitószakasz */}
      <HomeHero />

      {/* A gyűjtemény számokban */}
      <CollectionStats />

      {/* Kiemelt paklik - mobilon rejtve */}
      <FeaturedCards />

      {/* A gyűjtő bemutatkozása */}
      <AboutCollector />

    </main>
  );
}

export default HomePage;
