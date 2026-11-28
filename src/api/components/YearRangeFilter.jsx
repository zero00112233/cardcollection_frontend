
import React from "react";
import "./YearRangeFilter.css";

const YEAR_PRESETS = [
  {
    label: "1800 előtt",
    from: "",
    to: "1799",
  },
  {
    label: "1800–1899",
    from: "1800",
    to: "1899",
  },
  {
    label: "1900–1999",
    from: "1900",
    to: "1999",
  },
  {
    label: "2000-től",
    from: "2000",
    to: "",
  },
];

function YearRangeFilter({
  filters,
  setFilters,
  idPrefix = "desktop",
}) {
  const yearFrom = filters.year_from ?? "";
  const yearTo = filters.year_to ?? "";

  const invalidRange =
    yearFrom !== "" &&
    yearTo !== "" &&
    Number(yearFrom) > Number(yearTo);

  const handleChange = (field, value) => {
    setFilters((previous) => ({
      ...previous,
      [field]: value,
    }));
  };

  const selectPreset = (from, to) => {
    setFilters((previous) => ({
      ...previous,
      year_from: from,
      year_to: to,
    }));
  };

  const clearYearRange = () => {
    setFilters((previous) => {
      const updated = { ...previous };

      delete updated.year_from;
      delete updated.year_to;

      return updated;
    });
  };

  return (
    <fieldset className="year-range-filter">

      <legend className="year-range-title">
        Évszámtartomány
      </legend>

      <div className="year-range-inputs">

        <div className="year-range-field">

          <label htmlFor={`${idPrefix}-year-from`}>
            Kezdő év
          </label>

          <input
            id={`${idPrefix}-year-from`}
            type="number"
            className="form-control year-range-input"
            min="1"
            step="1"
            placeholder="Évtől"
            value={yearFrom}
            onChange={(event) =>
              handleChange(
                "year_from",
                event.target.value
              )
            }
            aria-invalid={invalidRange}
          />

        </div>

        <div className="year-range-field">

          <label htmlFor={`${idPrefix}-year-to`}>
            Záró év
          </label>

          <input
            id={`${idPrefix}-year-to`}
            type="number"
            className="form-control year-range-input"
            min="1"
            step="1"
            placeholder="Évig"
            value={yearTo}
            onChange={(event) =>
              handleChange(
                "year_to",
                event.target.value
              )
            }
            aria-invalid={invalidRange}
          />

        </div>

      </div>

      {invalidRange && (
        <p className="year-range-error" role="alert">
          A kezdő év nem lehet nagyobb
          a záró évnél.
        </p>
      )}

      <div className="year-range-presets">

        {YEAR_PRESETS.map((preset) => {

          const isActive =
            String(yearFrom) === preset.from &&
            String(yearTo) === preset.to;

          return (
            <button
              key={preset.label}
              type="button"
              className={
                `year-range-preset ${
                  isActive ? "active" : ""
                }`
              }
              aria-pressed={isActive}
              onClick={() =>
                selectPreset(
                  preset.from,
                  preset.to
                )
              }
            >
              {preset.label}
            </button>
          );
        })}

      </div>

      {(yearFrom !== "" || yearTo !== "") && (
        <button
          type="button"
          className="year-range-clear"
          onClick={clearYearRange}
        >
          Évszámszűrés törlése
        </button>
      )}

    </fieldset>
  );
}

export default YearRangeFilter;
