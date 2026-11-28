
import React from "react";
import "./CollectionSearch.css";

function CollectionSearch({ searchQuery, setSearchQuery }) {

  return (
    <div
      className="collection-search"
      role="search"
      aria-label="Keresés a gyűjteményben"
    >

      <div className="collection-search-wrapper">

        {/* Keresés ikon */}

        <svg
          className="collection-search-icon"
          xmlns="http://www.w3.org/2000/svg"
          width="22"
          height="22"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.7"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <circle cx="11" cy="11" r="8" />
          <path d="m21 21-4.35-4.35" />
        </svg>

        {/* Keresőmező */}

        <input
          type="search"
          className="collection-search-input"
          placeholder="Keresés a gyűjteményben..."
          aria-label="Keresés a kártyapaklik között"
          value={searchQuery}
          onChange={(event) =>
            setSearchQuery(event.target.value)
          }
          autoComplete="off"
        />

        {/* Keresés törlése */}

        {searchQuery.length > 0 && (
          <button
            type="button"
            className="collection-search-clear"
            onClick={() => setSearchQuery("")}
            aria-label="Keresés törlése"
            title="Keresés törlése"
          >
            ×
          </button>
        )}

      </div>

      <p className="collection-search-hint">
        Keresés név, azonosító, gyártó,
        ország, évszám vagy kártyatípus alapján.
      </p>

    </div>
  );
}

export default CollectionSearch;
