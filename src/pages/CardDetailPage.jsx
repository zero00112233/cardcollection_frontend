
import React, { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import MyAxios from "../api/MyAxios";
import CardGallery from "../api/components/CardGallery";
import RelatedCards from "../api/components/RelatedCards";
import "./CardDetailPage.css";

/* Hiányzó adatok kezelése */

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

function normalizeValue(value) {
  if (value === null || value === undefined) {
    return null;
  }

  const text = String(value).trim();

  if (
    MISSING_VALUES.includes(
      text.toLocaleLowerCase("hu-HU")
    )
  ) {
    return null;
  }

  return text;
}

/* Évszám formázása */

function formatYear(value) {
  const normalized = normalizeValue(value);

  if (normalized === null) return null;

  const year = Number(normalized);

  return Number.isInteger(year) && year > 0
    ? String(year)
    : null;
}

/* Darabszám formázása */

function formatCount(value) {
  const normalized = normalizeValue(value);

  if (normalized === null) return null;

  const count = Number(normalized);

  return Number.isInteger(count) && count >= 0
    ? String(count)
    : null;
}

/* Adatérték megjelenítése */

function DataValue({ value }) {
  const normalized = normalizeValue(value);

  if (normalized === null) {
    return (
      <em className="detail-unknown-value">
        Ismeretlen
      </em>
    );
  }

  return normalized;
}

/* =====================================
   API-hibák kezelése
   ===================================== */

function getErrorDetails(error) {
  const status = error.response?.status;

  if (status === 404) {
    return {
      title: "A kártyapakli nem található",
      message:
        "A keresett pakli nem szerepel a gyűjteményben, vagy már nem érhető el.",
      retry: false,
    };
  }

  if (
    error.code === "ECONNABORTED" ||
    error.code === "ETIMEDOUT"
  ) {
    return {
      title: "A betöltés túl sokáig tartott",
      message:
        "A szerver nem válaszolt időben. Kérjük, próbáld meg újra.",
      retry: true,
    };
  }

  if (!error.response) {
    return {
      title: "Kapcsolódási hiba",
      message:
        "Jelenleg nem sikerült kapcsolatot létesíteni a szerverrel.",
      retry: true,
    };
  }

  if (status >= 500) {
    return {
      title: "Átmeneti szerverhiba",
      message:
        "A kártyapakli adatai jelenleg nem tölthetők be. Kérjük, próbáld meg később.",
      retry: true,
    };
  }

  return {
    title: "Az adatlap nem érhető el",
    message:
      "Hiba történt a kártyapakli adatainak lekérése során.",
    retry: true,
  };
}

/* =====================================
   Részletes adatlap
   ===================================== */

function CardDetailPage() {
  const { cardId } = useParams();

  const [result, setResult] = useState(null);
  const [attempt, setAttempt] = useState(0);

  /* Oldal tetejére görgetés */

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [cardId]);

  /* API-lekérés */

  useEffect(() => {
    const controller = new AbortController();

    MyAxios.get(
      `/api/cards/${encodeURIComponent(cardId)}`,
      {
        signal: controller.signal,
        timeout: 15000,
      }
    )
      .then((response) => {
        if (controller.signal.aborted) return;

        const data = response.data;

        if (
          !data ||
          typeof data !== "object" ||
          Array.isArray(data) ||
          data.card_id == null ||
          String(data.card_id) !== String(cardId)
        ) {
          setResult({
            cardId,
            attempt,
            error: {
              title: "Érvénytelen adatlap",
              message:
                "A szerver nem megfelelő adatokat küldött vissza.",
              retry: true,
            },
          });

          return;
        }

        setResult({
          cardId,
          attempt,
          card: data,
          error: null,
        });
      })
      .catch((error) => {
        if (controller.signal.aborted) return;

        setResult({
          cardId,
          attempt,
          error: getErrorDetails(error),
        });
      });

    return () => controller.abort();

  }, [cardId, attempt]);

  /* Az aktuális lekérés állapota */

  const currentResult =
    result?.cardId === cardId &&
    result?.attempt === attempt
      ? result
      : null;

  const loading = currentResult === null;
  const card = currentResult?.card ?? null;
  const error = currentResult?.error ?? null;

  const retryLoading = () => {
    setAttempt((previous) => previous + 1);
  };

  /* =====================================
     Betöltési állapot
     ===================================== */

  if (loading) {
    return (
      <main className="detail-page">
        <div className="detail-status">

          <div
            className="detail-loading-content"
            role="status"
          >
            <div
              className="spinner-border"
              aria-hidden="true"
            />

            <h1 className="detail-status-title">
              Adatlap betöltése
            </h1>

            <p>
              A kártyapakli adatainak lekérése folyamatban van.
            </p>
          </div>

          <Link
            to="/collection"
            className="detail-back-link"
          >
            ← Vissza a gyűjteményhez
          </Link>

        </div>
      </main>
    );
  }

  /* =====================================
     Hibaállapot
     ===================================== */

  if (error || !card) {
    return (
      <main className="detail-page">
        <div className="detail-status">

          <div
            className="detail-status-symbol"
            aria-hidden="true"
          >
            ♠
          </div>

          <h1 className="detail-status-title">
            {error?.title ||
              "Az adatlap nem érhető el"}
          </h1>

          <div
            className="detail-status-ornament"
            aria-hidden="true"
          >
            <span />
            <span>♦</span>
            <span />
          </div>

          <p role="alert">
            {error?.message ||
              "Nem található megjeleníthető adat."}
          </p>

          <div className="detail-status-actions">

            {error?.retry && (
              <button
                type="button"
                className="btn btn-collection"
                onClick={retryLoading}
              >
                <span aria-hidden="true">↻</span>
                Újrapróbálkozás
              </button>
            )}

            <Link
              to="/collection"
              className="btn detail-status-back"
            >
              Vissza a gyűjteményhez
            </Link>

          </div>

        </div>
      </main>
    );
  }

  /* =====================================
     Adatok előkészítése
     ===================================== */

  const cardName =
    normalizeValue(card.name) ??
    "Névtelen kártyapakli";

  const year = formatYear(card.year);
  const country = normalizeValue(card.country);

  const manufacturer =
    normalizeValue(card.manufacturer) ??
    normalizeValue(card.manufacturer_short);

  const subtitle = [country, year]
    .filter((value) => value !== null)
    .join(" · ");

  const description =
    normalizeValue(card.description);

  const basicData = [
    { label: "Gyártó", value: manufacturer },
    { label: "Ország", value: country },
    { label: "Város", value: normalizeValue(card.city) },
    { label: "Évszám", value: year },
    { label: "Gyártói jelzés", value: normalizeValue(card.signetta) },
    { label: "Típus", value: normalizeValue(card.type1) },
    { label: "Altípus", value: normalizeValue(card.type2) },
  ];

  const technicalData = [
    {
      label: "Lapok száma",
      value: formatCount(card.card_count),
      symbol: "♠",
    },
    {
      label: "Jokerek",
      value: formatCount(card.joker),
      symbol: "☆",
    },
    {
      label: "Extra lapok",
      value: formatCount(card.extra_cards),
      symbol: "+",
    },
    {
      label: "Színrendszer",
      value: normalizeValue(card.suit),
      symbol: "♣",
    },
    {
      label: "Index",
      value: normalizeValue(card.index),
      symbol: "Aa",
    },
    {
      label: "Méret",
      value: normalizeValue(card.size),
      symbol: "↔",
    },
  ];

  const hasMissingData = [
    ...basicData,
    ...technicalData,
  ].some(({ value }) => value === null);

  /* =====================================
     Adatlap megjelenítése
     ===================================== */

  return (
    <main className="detail-page">

      <div className="detail-container">

        {/* Navigáció */}

        <nav
          className="detail-navigation"
          aria-label="Adatlap navigáció"
        >
          <Link
            to="/collection"
            className="detail-back-link"
          >
            <span aria-hidden="true">←</span>
            Vissza a gyűjteményhez
          </Link>
        </nav>

        {/* Galéria és alapadatok */}

        <section
          className="detail-main"
          aria-labelledby="detail-title"
        >
          <CardGallery
            key={card.card_id}
            card={card}
          />

          <div className="detail-information">

            <p className="detail-identifier">
              Gyűjteményi azonosító
              <span>{card.card_id}</span>
            </p>

            <h1
              id="detail-title"
              className="detail-title"
            >
              {cardName}
            </h1>

            {subtitle && (
              <p className="detail-subtitle">
                {subtitle}
              </p>
            )}

            <div
              className="detail-ornament"
              aria-hidden="true"
            >
              <span />
              <span>♦</span>
              <span />
            </div>

            <h2 className="detail-section-title">
              Alapadatok
            </h2>

            <dl className="detail-facts">

              {basicData.map(({ label, value }) => (
                <div
                  className="detail-fact"
                  key={label}
                >
                  <dt>{label}</dt>
                  <dd>
                    <DataValue value={value} />
                  </dd>
                </div>
              ))}

            </dl>

          </div>

        </section>

        {/* Technikai adatok */}

        <section
          className="detail-technical"
          aria-labelledby="detail-technical-title"
        >
          <h2
            id="detail-technical-title"
            className="detail-section-title"
          >
            A pakli technikai adatai
          </h2>

          <dl className="detail-technical-grid">

            {technicalData.map(
              ({ label, value, symbol }) => (
                <div
                  className="detail-technical-card"
                  key={label}
                >
                  <span
                    className="detail-technical-symbol"
                    aria-hidden="true"
                  >
                    {symbol}
                  </span>

                  <dt className="detail-technical-label">
                    {label}
                  </dt>

                  <dd className="detail-technical-value">
                    <DataValue value={value} />
                  </dd>
                </div>
              )
            )}

          </dl>

          {hasMissingData && (
            <p className="detail-data-note">
              Az ismeretlenként jelölt adatok
              jelenleg nem állnak rendelkezésre.
            </p>
          )}

        </section>

        {/* Történeti leírás */}

        {description && (
          <section
            className="detail-history"
            aria-labelledby="detail-history-title"
          >
            <div className="detail-history-inner">

              <p className="detail-history-eyebrow">
                Történelmi háttér
              </p>

              <h2
                id="detail-history-title"
                className="detail-history-title"
              >
                A kártyapakli története
              </h2>

              <div
                className="detail-history-ornament"
                aria-hidden="true"
              >
                <span />
                <span>♦</span>
                <span />
              </div>

              <div className="detail-history-text">
                {description}
              </div>

            </div>
          </section>
        )}

        {/* Kapcsolódó kártyapaklik */}

        <RelatedCards card={card} />

      </div>

    </main>
  );
}

export default CardDetailPage;
