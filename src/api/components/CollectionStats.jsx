
import React, { useContext } from "react";
import { ApiContext } from "../Context/apiContext";
import "./CollectionStats.css";

function CollectionStats() {
  const { CardList } = useContext(ApiContext);

  const cardList = Array.isArray(CardList) ? CardList : [];

  // Összes pakli száma
  const totalDecks = cardList.length;

  // Egyedi országok összegyűjtése
  const countries = new Set(
    cardList
      .map((card) =>
        String(card.country ?? "")
          .trim()
          .toLocaleLowerCase("hu-HU")
      )
      .filter(
        (country) =>
          country !== "" &&
          country !== "ismeretlen" &&
          country !== "unknown" &&
          country !== "-"
      )
  );

  const totalCountries = countries.size;

  // Érvényes évszámok összegyűjtése
  const currentYear = new Date().getFullYear();

  const years = cardList
    .map((card) => Number(card.year))
    .filter(
      (year) =>
        Number.isInteger(year) &&
        year > 0 &&
        year <= currentYear
    );

  // Legrégebbi és legújabb pakli
  const oldestYear =
    years.length > 0 ? Math.min(...years) : "—";

  const newestYear =
    years.length > 0 ? Math.max(...years) : "—";

  // Megjelenítendő statisztikák
  const stats = [
    {
      id: "decks",
      symbol: "♠",
      value: totalDecks,
      label: "Kártyapakli",
    },
    {
      id: "countries",
      symbol: "♣",
      value: totalCountries,
      label: "Ország",
    },
    {
      id: "oldest",
      symbol: "♥",
      value: oldestYear,
      label: "Legrégebbi pakli",
    },
    {
      id: "newest",
      symbol: "♦",
      value: newestYear,
      label: "Legújabb pakli",
    },
  ];

  return (
    <section
      className="collection-stats"
      aria-labelledby="collection-stats-title"
    >
      <div className="collection-stats-container">

        {/* Szakasz fejléce */}
        <div className="collection-stats-header">

          <span className="collection-stats-eyebrow">
            Évszázadok öröksége
          </span>

          <h2
            id="collection-stats-title"
            className="collection-stats-title"
          >
            A gyűjtemény számokban
          </h2>

          <div
            className="collection-stats-ornament"
            aria-hidden="true"
          >
            <span />
            <span>♦</span>
            <span />
          </div>

        </div>

        {/* Statisztikai elemek */}
        <div className="collection-stats-grid">

          {stats.map((stat) => (
            <div
              key={stat.id}
              className="collection-stat-item"
            >
              <span
                className="collection-stat-symbol"
                aria-hidden="true"
              >
                {stat.symbol}
              </span>

              <span className="collection-stat-value">
                {stat.value}
              </span>

              <span className="collection-stat-label">
                {stat.label}
              </span>
            </div>
          ))}

        </div>

        {/* Záró szöveg */}
        <p className="collection-stats-description">
          Különböző korok, kultúrák és történetek
          egyetlen gyűjteményben.
        </p>

      </div>
    </section>
  );
}

export default CollectionStats;
