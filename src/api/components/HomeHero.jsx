
import React from "react";
import { Link } from "react-router-dom";
import "./HomeHero.css";

function HomeHero() {
  return (
    <section
      className="home-hero"
      aria-labelledby="hero-title"
    >
      <div className="home-hero-container">

        {/* Bal oldali bemutatkozás */}
        <div className="home-hero-content">

          <span className="home-hero-eyebrow">
            Egy magángyűjtemény kincsei
          </span>

          <h1 id="hero-title" className="home-hero-title">
            Történelem
            <br />
            a kártyalapokon
          </h1>

          {/* Díszítő elválasztó */}
          <div
            className="home-hero-ornament"
            aria-hidden="true"
          >
            <span />
            <span>♦</span>
            <span />
          </div>

          <p className="home-hero-description">
            Különböző korok, országok és kultúrák
            játékkártyái egy magángyűjteményben.
          </p>

          <p className="home-hero-description">
            Fedezd fel a francia, magyar és tarokk
            kártyák különleges világát, a történelmi
            pakliktól egészen a modern kiadásokig.
          </p>

          <div className="home-hero-actions">
            <Link
              to="/collection"
              className="btn btn-collection home-hero-button"
            >
              A gyűjtemény felfedezése
              <span aria-hidden="true">→</span>
            </Link>
          </div>

        </div>

        {/* Jobb oldali fénykép */}
        <figure className="home-hero-figure">
          <div className="home-hero-image-frame">
            <img
              src={`${import.meta.env.BASE_URL}images/home-hero.jpg`}
              alt="Játékkártyák a magángyűjteményből"
              className="home-hero-image"
              fetchPriority="high"
              width="1200"
              height="1600"
            />
          </div>

          <figcaption className="home-hero-caption">
            Különböző korszakok emlékei
          </figcaption>
        </figure>

      </div>
    </section>
  );
}

export default HomeHero;
