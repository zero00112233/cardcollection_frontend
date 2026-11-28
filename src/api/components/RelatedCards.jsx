
import React, { useContext, useMemo } from "react";
import { Link } from "react-router-dom";
import { ApiContext } from "../Context/apiContext";
import Card from "./Card";
import "./RelatedCards.css";

const MAX_RELATED_CARDS = 3;

const MISSING_VALUES = [
  "",
  "-",
  "–",
  "—",
  "?",
  "ismeretlen",
  "ismretlen",
  "unknown",
  "n/a",
];

/* =========================================
   Adatok normalizálása
   ========================================= */

function normalizeValue(value) {
  const normalized = String(value ?? "")
    .trim()
    .toLocaleLowerCase("hu-HU")
    .replace(/\s+/g, " ");

  if (MISSING_VALUES.includes(normalized)) {
    return "";
  }

  return normalized;
}

/* Két adat összehasonlítása */

function matches(a, b) {
  const first = normalizeValue(a);
  const second = normalizeValue(b);

  return first !== "" && first === second;
}

/* =========================================
   Gyártók összehasonlítása
   ========================================= */

function getManufacturers(card) {
  return [
    normalizeValue(card.manufacturer),
    normalizeValue(card.manufacturer_short),
  ].filter(Boolean);
}

function sameManufacturer(first, second) {
  const firstManufacturers =
    getManufacturers(first);

  const secondManufacturers =
    getManufacturers(second);

  return firstManufacturers.some(
    (manufacturer) =>
      secondManufacturers.includes(manufacturer)
  );
}

/* =========================================
   Évszámok összehasonlítása
   ========================================= */

function hasSimilarYear(first, second) {
  const firstYear = Number(first);
  const secondYear = Number(second);

  if (
    !Number.isInteger(firstYear) ||
    !Number.isInteger(secondYear) ||
    firstYear <= 0 ||
    secondYear <= 0
  ) {
    return false;
  }

  return Math.abs(firstYear - secondYear) <= 25;
}

/* =========================================
   Hasonlósági pontszám
   ========================================= */

function getSimilarityScore(current, candidate) {
  let score = 0;

  // Azonos gyártó

  if (sameManufacturer(current, candidate)) {
    score += 5;
  }

  // Azonos altípus

  if (matches(current.type2, candidate.type2)) {
    score += 4;
  }

  // Azonos színrendszer

  if (matches(current.suit, candidate.suit)) {
    score += 3;
  }

  // Azonos ország

  if (matches(current.country, candidate.country)) {
    score += 2;
  }

  // Hasonló évszám

  if (hasSimilarYear(current.year, candidate.year)) {
    score += 2;
  }

  // Azonos típus

  if (matches(current.type1, candidate.type1)) {
    score += 1;
  }

  return score;
}

/* =========================================
   Kapcsolódó paklik kiválasztása
   ========================================= */

function getRelatedCards(currentCard, cardList) {
  return cardList

    // A megnyitott pakli kizárása

    .filter(
      (candidate) =>
        candidate &&
        candidate.card_id != null &&
        String(candidate.card_id) !==
          String(currentCard.card_id)
    )

    // Pontszám kiszámítása

    .map((candidate) => ({
      card: candidate,
      score: getSimilarityScore(
        currentCard,
        candidate
      ),
    }))

    // Nem kapcsolódó paklik kizárása

    .filter(({ score }) => score > 0)

    // Legmagasabb pontszám előre

    .sort((a, b) => {
      if (a.score !== b.score) {
        return b.score - a.score;
      }

      // Azonos pontszám esetén
      // azonosító szerinti rendezés

      return String(a.card.card_id).localeCompare(
        String(b.card.card_id),
        "hu-HU",
        { numeric: true }
      );
    })

    // Legfeljebb három pakli

    .slice(0, MAX_RELATED_CARDS)

    .map(({ card }) => card);
}

/* =========================================
   Kapcsolódó kártyapaklik komponens
   ========================================= */

function RelatedCards({ card }) {
  const { CardList } = useContext(ApiContext);

  const relatedCards = useMemo(() => {
    if (!card || !Array.isArray(CardList)) {
      return [];
    }

    return getRelatedCards(card, CardList);

  }, [card, CardList]);

  // Ha nincs kapcsolódó pakli,
  // a szekció nem jelenik meg.

  if (relatedCards.length === 0) {
    return null;
  }

  return (
    <section
      className="related-cards"
      aria-labelledby="related-cards-title"
    >

      {/* Szekció fejléce */}

      <div className="related-cards-header">

        <p className="related-cards-eyebrow">
          Fedezd fel a gyűjteményt
        </p>

        <h2
          id="related-cards-title"
          className="related-cards-title"
        >
          Kapcsolódó kártyapaklik
        </h2>

        <div
          className="related-cards-ornament"
          aria-hidden="true"
        >
          <span />
          <span>♦</span>
          <span />
        </div>

        <p className="related-cards-description">
          További, hasonló eredetű, korú vagy
          típusú paklik a gyűjteményből.
        </p>

      </div>

      {/* Kapcsolódó paklik */}

      <div className="related-cards-grid">

        {relatedCards.map((relatedCard) => (
          <Card
            key={relatedCard.card_id}
            card={relatedCard}
          />
        ))}

      </div>

      {/* Vissza a gyűjteményhez */}

      <div className="related-cards-footer">

        <Link
          to="/collection"
          className="btn btn-collection"
        >
          A teljes gyűjtemény megtekintése
        </Link>

      </div>

    </section>
  );
}

export default RelatedCards;
