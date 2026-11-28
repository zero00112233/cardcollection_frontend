import React, {
  useContext,
  useEffect,
  useState,
  useMemo,
} from "react";

import { ApiContext } from "../Context/apiContext";
import MyAxios from "../MyAxios";

import Card from "./Card";
import FilterSidebar from "./FilterSidebar";
import ActiveFilters from "./ActiveFilter";
import CollectionSearch from "./CollectionSearch";
import CollectionSort from "./CollectionSort";

import { Offcanvas } from "react-bootstrap";

/* =========================================
   Kereshető adatmezők
   ========================================= */

const SEARCH_FIELDS = [
  "name",
  "card_id",
  "manufacturer",
  "manufacturer_short",
  "country",
  "city",
  "year",
  "suit",
  "type1",
  "type2",
];

const LOCAL_FILTER_FIELDS = ["year_from", "year_to", "type2"];

function hasFilterValue(value) {
  return value !== "" && value !== null && value !== undefined;
}

function filterLocalCards(cards, filters) {
  const hasFrom = hasFilterValue(filters.year_from);
  const hasTo = hasFilterValue(filters.year_to);
  const from = Number(filters.year_from);
  const to = Number(filters.year_to);

  if ((hasFrom && (!Number.isInteger(from) || from < 1)) ||
      (hasTo && (!Number.isInteger(to) || to < 1)) ||
      (hasFrom && hasTo && from > to)) return [];

  return cards.filter((card) => {
    if (hasFilterValue(filters.type2) &&
        String(card.type2 ?? "") !== String(filters.type2)) return false;
    if (!hasFrom && !hasTo) return true;
    const year = Number(card.year);
    return Number.isInteger(year) && year > 0 &&
      (!hasFrom || year >= from) && (!hasTo || year <= to);
  });
}

/* =========================================
   Szöveg normalizálása
   ========================================= */

function normalizeSearchText(value) {
  return String(value ?? "")
    .toLocaleLowerCase("hu-HU")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim();
}

/* =========================================
   Hiányzó adatok ellenőrzése
   ========================================= */

function isMissingValue(value) {
  const normalized = normalizeSearchText(value);

  return [
    "",
    "-",
    "—",
    "?",
    "ismeretlen",
    "unknown",
  ].includes(normalized);
}

/* =========================================
   Szöveges adatok összehasonlítása
   ========================================= */

function compareText(a, b, direction = 1) {
  const aMissing = isMissingValue(a);
  const bMissing = isMissingValue(b);

  if (aMissing && bMissing) return 0;
  if (aMissing) return 1;
  if (bMissing) return -1;

  return (
    String(a).trim().localeCompare(
      String(b).trim(),
      "hu-HU",
      {
        numeric: true,
        sensitivity: "base",
      }
    ) * direction
  );
}

/* =========================================
   Évszámok összehasonlítása
   ========================================= */

function compareYears(a, b, direction = 1) {
  const yearA = Number(a);
  const yearB = Number(b);

  const validA =
    Number.isInteger(yearA) && yearA > 0;

  const validB =
    Number.isInteger(yearB) && yearB > 0;

  if (!validA && !validB) return 0;
  if (!validA) return 1;
  if (!validB) return -1;

  return (yearA - yearB) * direction;
}

/* =========================================
   Gyártó nevének meghatározása
   ========================================= */

function getManufacturer(card) {
  return !isMissingValue(card.manufacturer_short)
    ? card.manufacturer_short
    : card.manufacturer;
}

/* =========================================
   Kártyapaklik rendezése
   ========================================= */

function sortCards(cards, sortBy) {
  if (sortBy === "default") {
    return cards;
  }

  // Másolat készítése, hogy az eredeti
  // tömb sorrendje ne változzon meg.

  return [...cards].sort((a, b) => {
    let result = 0;

    switch (sortBy) {

      case "year-asc":
        result = compareYears(a.year, b.year, 1);
        break;

      case "year-desc":
        result = compareYears(a.year, b.year, -1);
        break;

      case "name-asc":
        result = compareText(a.name, b.name, 1);
        break;

      case "name-desc":
        result = compareText(a.name, b.name, -1);
        break;

      case "manufacturer-asc":
        result = compareText(
          getManufacturer(a),
          getManufacturer(b)
        );
        break;

      case "country-asc":
        result = compareText(
          a.country,
          b.country
        );
        break;

      case "id-asc":
        result = compareText(
          a.card_id,
          b.card_id
        );
        break;

      default:
        return 0;
    }

    // Azonos értékek esetén azonosító
    // alapján rendezzük a paklikat.

    return (
      result ||
      compareText(a.card_id, b.card_id)
    );
  });
}

/* =========================================
   CardAlbum komponens
   ========================================= */

function CardAlbum() {

  const { CardList } = useContext(ApiContext);

  const [showFilters, setShowFilters] =
    useState(false);

  const [filters, setFilters] =
    useState({});

  const [filteredCards, setFilteredCards] =
    useState([]);

  const [searchQuery, setSearchQuery] =
    useState("");

  // Új: rendezés állapota

  const [sortBy, setSortBy] =
    useState("default");

  const [loading, setLoading] =
    useState(false);

  const [error, setError] =
    useState(null);

  const cardList = Array.isArray(CardList)
    ? CardList
    : [];

  /* =====================================
     Aktív szűrők
     ===================================== */

  const activeFilterCount =
    Object.values(filters).filter(
      (value) =>
        value !== "" &&
        value !== null &&
        value !== undefined
    ).length;

  const hasActiveFilters =
    activeFilterCount > 0;

  const apiFilterKey = JSON.stringify(
    Object.fromEntries(
      Object.entries(filters)
        .filter(([key, value]) =>
          !LOCAL_FILTER_FIELDS.includes(key) && hasFilterValue(value)
        )
        .sort(([a], [b]) => a.localeCompare(b))
    )
  );
  const apiFilters = useMemo(() => JSON.parse(apiFilterKey), [apiFilterKey]);
  const hasApiFilters = Object.keys(apiFilters).length > 0;


  /* =====================================
     Szűrés a Laravel API segítségével
     ===================================== */

  useEffect(() => {

    setError(null);

    if (!hasApiFilters) {
      setLoading(false);
      return;
    }

    const controller = new AbortController();

    setLoading(true);

    MyAxios.post("/api/cards/filter", apiFilters, {
      signal: controller.signal,
    })
      .then((response) => {

        if (!controller.signal.aborted) {
          setFilteredCards(Array.isArray(response.data.data) ? response.data.data : []);
        }

      })
      .catch((error) => {

        if (!controller.signal.aborted) {

          console.error("Szűrési hiba:", error);

          setError(
            "A szűrés során hiba történt."
          );
        }

      })
      .finally(() => {

        if (!controller.signal.aborted) {
          setLoading(false);
        }

      });

    return () => controller.abort();

  }, [apiFilters, hasApiFilters]);

  /* =====================================
     Szűrés eredménye
     ===================================== */

  const apiResultCards = hasApiFilters ? filteredCards : cardList;

  const baseCards = useMemo(
    () => filterLocalCards(apiResultCards, filters),
    [apiResultCards, filters]
  );

  /* =====================================
     Szöveges keresés
     ===================================== */

  const normalizedQuery =
    normalizeSearchText(searchQuery);

  const hasSearch =
    normalizedQuery.length > 0;

  const searchedCards = useMemo(() => {

    if (!normalizedQuery) {
      return baseCards;
    }

    const searchWords = normalizedQuery
      .split(/\s+/)
      .filter(Boolean);

    return baseCards.filter((card) => {

      const searchableText = SEARCH_FIELDS
        .map((field) =>
          normalizeSearchText(card[field])
        )
        .join(" ");

      return searchWords.every((word) =>
        searchableText.includes(word)
      );

    });

  }, [baseCards, normalizedQuery]);

  /* =====================================
     Rendezés
     ===================================== */

  const displayedCards = useMemo(() => {

    return sortCards(searchedCards, sortBy);

  }, [searchedCards, sortBy]);

  /* =====================================
     Keresési feltételek törlése
     ===================================== */

  const clearAllConditions = () => {
    setFilters({});
    setSearchQuery("");
  };

  return (
    <div className="container-fluid py-4">
      <div className="row g-4">

        {/* Asztali szűrőpanel */}

        <div className="d-none d-md-block col-md-4 col-lg-3">

          <div className="filter-sidebar">

            <FilterSidebar
              cardList={cardList}
              filters={filters}
              setFilters={setFilters}
              idPrefix="desktop"
            />

          </div>

        </div>

        {/* Mobilos szűrőgomb */}

        <div className="col-12 d-md-none">

          <button
            type="button"
            className="btn btn-collection w-100"
            onClick={() => setShowFilters(true)}
          >
            Szűrők

            {activeFilterCount > 0 && (
              <span className="ms-2">
                ({activeFilterCount})
              </span>
            )}

          </button>

        </div>

        {/* Mobilos szűrőpanel */}

        <Offcanvas
          show={showFilters}
          onHide={() => setShowFilters(false)}
          placement="start"
          className="mobile-filter-panel"
        >

          <Offcanvas.Header
            closeButton
            closeLabel="Bezárás"
          >

            <Offcanvas.Title>
              Gyűjtemény szűrése
            </Offcanvas.Title>

          </Offcanvas.Header>

          <Offcanvas.Body>

            <FilterSidebar
              cardList={cardList}
              filters={filters}
              setFilters={setFilters}
              idPrefix="mobile"
              mobile={true}
            />

          </Offcanvas.Body>

          <div className="mobile-filter-footer">

            <button
              type="button"
              className="btn btn-collection w-100"
              onClick={() => setShowFilters(false)}
            >
              {loading
                ? "Találatok betöltése..."
                : error
                  ? "Szűrési hiba – bezárás"
                  : `Találatok megtekintése (${displayedCards.length})`}
            </button>

          </div>

        </Offcanvas>

        {/* Jobb oldali gyűjtemény */}

        <div className="col-12 col-md-8 col-lg-9">

          {/* Keresőmező */}

          <CollectionSearch
            searchQuery={searchQuery}
            setSearchQuery={setSearchQuery}
          />

          {/* Aktív szűrőcímkék */}

          <ActiveFilters
            filters={filters}
            setFilters={setFilters}
          />

          {/* =================================
              Találatok és rendezés
              ================================= */}

          <div className="collection-toolbar">

            <div
              className="collection-result-count"
              role="status"
            >
              {loading ? (

                "Betöltés..."

              ) : error ? (

                "Szűrési hiba"

              ) : (

                <>
                  <strong>
                    {displayedCards.length}
                  </strong>

                  {" / "}

                  {cardList.length}

                  {" kártyapakli"}
                </>

              )}
            </div>

            <CollectionSort
              sortBy={sortBy}
              setSortBy={setSortBy}
            />

          </div>

          {/* Betöltésjelző */}

          {loading ? (

            <div className="text-center py-5">

              <div
                className="spinner-border"
                role="status"
              >

                <span className="visually-hidden">
                  Betöltés...
                </span>

              </div>

              <p className="mt-3">
                Kártyák betöltése...
              </p>

            </div>

          /* Hibakezelés */

          ) : error ? (

            <div className="alert alert-danger">
              {error}
            </div>

          /* Katalóguskártyák */

          ) : displayedCards.length > 0 ? (

            <div className="row g-3">

              {displayedCards.map((card, index) => (

                <div
                  className="col-6 col-lg-4 col-xxl-3 d-flex"
                  key={card.card_id ?? index}
                >

                  <Card card={card} />

                </div>

              ))}

            </div>

          /* Nincs találat */

          ) : (

            <div className="text-center py-5">

              <div
                aria-hidden="true"
                style={{
                  fontSize: "48px",
                  color: "var(--color-gold)",
                  marginBottom: "12px",
                }}
              >
                ♠
              </div>

              <h2
                style={{
                  fontSize: "30px",
                  marginBottom: "12px",
                }}
              >
                Nincs találat
              </h2>

              <p
                style={{
                  color: "var(--color-brown)",
                  fontSize: "14px",
                }}
              >
                {hasSearch || hasActiveFilters
                  ? "Nincs a keresési feltételeknek megfelelő kártyapakli."
                  : "Jelenleg nincs megjeleníthető kártyapakli."}
              </p>

              {(hasSearch || hasActiveFilters) && (

                <button
                  type="button"
                  className="btn btn-collection mt-2"
                  onClick={clearAllConditions}
                >
                  Keresési feltételek törlése
                </button>

              )}

            </div>

          )}

        </div>

      </div>
    </div>
  );
}

export default CardAlbum;
