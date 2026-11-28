
import React from "react";
import "./ActiveFilter.css";

const filterLabels = {
  manufacturer_short: "Gyártó",
  city: "Város",
  country: "Ország",
  card_count: "Lapok száma",
  joker: "Jokerek",
  extra_cards: "Extra lapok",
  suit: "Színrendszer",
  index: "Index",
  type1: "Típus",
  type2: "Altípus",
  year_from: "Évtől",
  year_to: "Évig",
};

function ActiveFilters({ filters, setFilters }) {
  const activeFilters = Object.entries(filters).filter(
    ([key, value]) =>
      value !== "" &&
      value !== null &&
      value !== undefined
  );

  const removeFilter = (key) => {
    setFilters((previous) => {
      const updatedFilters = { ...previous };

      delete updatedFilters[key];

      return updatedFilters;
    });
  };

  const clearAllFilters = () => {
    setFilters({});
  };

  if (activeFilters.length === 0) {
    return null;
  }

  return (
    <section
      className="active-filters"
      aria-label="Aktív szűrők"
    >
      <div className="active-filters-header">
        <span className="active-filters-title">
          Aktív szűrők ({activeFilters.length})
        </span>

        <button
          type="button"
          className="active-filters-clear"
          onClick={clearAllFilters}
        >
          Összes törlése
        </button>
      </div>

      <div className="active-filters-list">
        {activeFilters.map(([key, value]) => (
          <div className="active-filter-chip" key={key}>
            <span className="active-filter-text">
              {filterLabels[key] ?? key}:{" "}
              <strong>{value}</strong>
            </span>

            <button
              type="button"
              className="active-filter-remove"
              onClick={() => removeFilter(key)}
              aria-label={`${filterLabels[key] ?? key} szűrő törlése`}
              title="Szűrő törlése"
            >
              ×
            </button>
          </div>
        ))}
      </div>
    </section>
  );
}

export default ActiveFilters;
