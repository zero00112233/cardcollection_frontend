
import React, { useContext } from "react";
import { Link } from "react-router-dom";
import { ApiContext } from "../Context/apiContext";
import "./FeaturedCards.css";

// =========================================
// A három kiemelt pakli azonosítója
// =========================================

const FEATURED_CARD_IDS = [
  "F 04029",
  "P 00149",
  "F 10010",
];

// Backend elérhetősége
const API_URL = (
  import.meta.env.VITE_API_URL ||
  "http://127.0.0.1:8000"
).replace(/\/+$/, "");

function FeaturedCards() {
  const { CardList } = useContext(ApiContext);

  const cardList = Array.isArray(CardList) ? CardList : [];

  // A kiválasztott paklik megkeresése
  // a megadott sorrend megtartásával
  const featuredCards = FEATURED_CARD_IDS
    .map((id) =>
      cardList.find(
        (card) => String(card.card_id) === String(id)
      )
    )
    .filter(Boolean);

  // Ha még nincs megjeleníthető pakli,
  // ne jelenjen meg üres szakasz
  if (featuredCards.length === 0) {
    return null;
  }

  return (
    <section
      className="featured-cards"
      aria-labelledby="featured-cards-title"
    >
      <div className="featured-cards-container">

        {/* Szakasz fejléce */}
        <div className="featured-cards-header">

          <span className="featured-cards-eyebrow">
            Válogatás a gyűjteményből
          </span>

          <h2
            id="featured-cards-title"
            className="featured-cards-title"
          >
            A gyűjtemény különleges darabjai
          </h2>

          <div
            className="featured-cards-ornament"
            aria-hidden="true"
          >
            <span />
            <span>♦</span>
            <span />
          </div>

          <p className="featured-cards-intro">
            Három kiválasztott pakli a játékkártyák
            gazdag világából, amelyek különböző korok
            és kultúrák emlékeit őrzik.
          </p>

        </div>

        {/* Kiemelt paklik */}
        <div className="featured-cards-grid">

          {featuredCards.map((card) => (
            <Link
              key={card.card_id}
              to={`/collection/${encodeURIComponent(card.card_id)}`}
              className="featured-card"
            >

              {/* Borítókép */}
              <div className="featured-card-image-wrapper">

                {card.cover_image ? (
                  <img
                    src={`${API_URL}/img/${encodeURIComponent(card.cover_image)}`}
                    alt={card.name || "Kártyapakli"}
                    className="featured-card-image"
                    loading="lazy"
                    onError={(event) => {
                      event.currentTarget.hidden = true;
                    }}
                  />
                ) : null}

                <div
                  className="featured-card-placeholder"
                  aria-hidden="true"
                >
                  ♠
                </div>

              </div>

              {/* Pakli adatai */}
              <div className="featured-card-content">

                <div className="featured-card-meta">
                  <span>
                    {card.country || "Ismeretlen ország"}
                  </span>

                  <span aria-hidden="true">·</span>

                  <span>
                    {Number(card.year) > 0
                      ? card.year
                      : "Ismeretlen év"}
                  </span>
                </div>

                <h3 className="featured-card-name">
                  {card.name || "Névtelen pakli"}
                </h3>

                <p className="featured-card-manufacturer">
                  {card.manufacturer_short ||
                    card.manufacturer ||
                    "Ismeretlen gyártó"}
                </p>

                {card.type2 && (
                  <p className="featured-card-type">
                    {card.type2}
                  </p>
                )}

                {/* Részletek */}
                <div className="featured-card-link">
                  <span>Részletek megtekintése</span>
                  <span aria-hidden="true">→</span>
                </div>

              </div>

            </Link>
          ))}

        </div>

        {/* Teljes gyűjtemény gomb */}
        <div className="featured-cards-footer">

          <Link
            to="/collection"
            className="btn btn-collection featured-cards-button"
          >
            A teljes gyűjtemény megtekintése
            <span aria-hidden="true">→</span>
          </Link>

        </div>

      </div>
    </section>
  );
}

export default FeaturedCards;
