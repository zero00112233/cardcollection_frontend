
import React from "react";
import "./CollectionSort.css";

const SORT_OPTIONS = [
  {
    value: "default",
    label: "Alapértelmezett",
  },
  {
    value: "year-asc",
    label: "Évszám – növekvő",
  },
  {
    value: "year-desc",
    label: "Évszám – csökkenő",
  },
  {
    value: "name-asc",
    label: "Név – A–Z",
  },
  {
    value: "name-desc",
    label: "Név – Z–A",
  },
  {
    value: "manufacturer-asc",
    label: "Gyártó – A–Z",
  },
  {
    value: "country-asc",
    label: "Ország – A–Z",
  },
  
];

function CollectionSort({ sortBy, setSortBy }) {
  return (
    <div className="collection-sort">

      <label
        htmlFor="collection-sort-select"
        className="collection-sort-label"
      >
        Rendezés:
      </label>

      <select
        id="collection-sort-select"
        className="form-select collection-sort-select"
        value={sortBy}
        onChange={(event) =>
          setSortBy(event.target.value)
        }
      >
        {SORT_OPTIONS.map((option) => (
          <option
            key={option.value}
            value={option.value}
          >
            {option.label}
          </option>
        ))}
      </select>

    </div>
  );
}

export default CollectionSort;
