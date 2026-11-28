
import React, { useState } from "react";
import "./FilterSidebar.css";
import YearRangeFilter from "./YearRangeFilter";

function FilterSidebar({
  cardList,
  filters,
  setFilters,
  idPrefix = "desktop",
  mobile = false,
}) {
  const [openField, setOpenField] = useState(null);

  const filterFields = [
    { key: "manufacturer_short", label: "Gyártó" },
    { key: "city", label: "Város" },
    { key: "country", label: "Ország" },
    { key: "card_count", label: "Lapok száma" },
    { key: "joker", label: "Jokerek" },
    { key: "extra_cards", label: "Extra lapok" },
    { key: "suit", label: "Színrendszer" },
    { key: "index", label: "Index" },
    { key: "type1", label: "Típus" },
    { key: "type2", label: "Altípus" },
  ];

  const handleChange = (field, value) => {
    setFilters((previous) => ({
      ...previous,
      [field]: value,
    }));

    setOpenField(null);
  };

  const clearFilters = () => {
    setFilters({});
    setOpenField(null);
  };

  return (
    <aside
      className={`card filter-card ${
        mobile ? "filter-card-mobile" : "shadow-sm"
      }`}
    >
      <div className="card-body">

        {/* Szűrőpanel címe */}

        {!mobile && (
          <h5 className="card-title mb-4">
            Kártyák szűrése
          </h5>
        )}

        {/* Meglévő szűrőmezők */}

        {filterFields.map(({ key, label }) => {
          const values = [
            ...new Set(
              cardList
                .map((card) => card[key])
                .filter(
                  (value) =>
                    value !== null &&
                    value !== undefined &&
                    String(value).trim() !== ""
                )
                .map(String)
            ),
          ].sort((a, b) =>
            a.localeCompare(b, "hu", {
              numeric: true,
              sensitivity: "base",
            })
          );

          if (values.length === 0) return null;

          const selectedValue = filters[key] ?? "";
          const isOpen = openField === key;
          const fieldId = `${idPrefix}-filter-${key}`;
          const isActive = selectedValue !== "";

          return (
            <div
              className={`mb-3 filter-field ${
                isActive ? "filter-active" : ""
              }`}
              key={key}
            >
              <label
                htmlFor={fieldId}
                className="form-label"
              >
                {label}
              </label>

              {mobile ? (
                <div className="mobile-select">

                  {/* Mobilos választómező */}

                  <button
                    type="button"
                    id={fieldId}
                    className="mobile-select-trigger"
                    aria-expanded={isOpen}
                    aria-controls={`${fieldId}-options`}
                    onClick={() =>
                      setOpenField(isOpen ? null : key)
                    }
                  >
                    <span>
                      {selectedValue === ""
                        ? "Összes"
                        : selectedValue}
                    </span>

                    <span
                      className="mobile-select-arrow"
                      aria-hidden="true"
                    >
                      {isOpen ? "▴" : "▾"}
                    </span>
                  </button>

                  {/* Mobilos választási lista */}

                  {isOpen && (
                    <div
                      id={`${fieldId}-options`}
                      className="mobile-select-options"
                    >
                      {["", ...values].map((value) => (
                        <button
                          type="button"
                          key={value}
                          aria-pressed={
                            String(selectedValue) === value
                          }
                          className={`mobile-select-option ${
                            String(selectedValue) === value
                              ? "selected"
                              : ""
                          }`}
                          onClick={() =>
                            handleChange(key, value)
                          }
                        >
                          <span>
                            {value === "" ? "Összes" : value}
                          </span>

                          {String(selectedValue) === value && (
                            <span aria-hidden="true">
                              ✓
                            </span>
                          )}
                        </button>
                      ))}
                    </div>
                  )}

                </div>
              ) : (

                /* Asztali választómező */

                <select
                  id={fieldId}
                  className="form-select"
                  value={selectedValue}
                  onChange={(event) =>
                    handleChange(key, event.target.value)
                  }
                >
                  <option value="">Összes</option>

                  {values.map((value) => (
                    <option key={value} value={value}>
                      {value}
                    </option>
                  ))}
                </select>
              )}
            </div>
          );
        })}

        {/* Új: évszámtartomány szerinti szűrés */}

        <YearRangeFilter
          filters={filters}
          setFilters={setFilters}
          idPrefix={idPrefix}
        />

        {/* Összes szűrő törlése */}

        <button
          type="button"
          className="btn filter-reset-button w-100 mt-2"
          onClick={clearFilters}
        >
          Szűrők törlése
        </button>

      </div>
    </aside>
  );
}

export default FilterSidebar;
