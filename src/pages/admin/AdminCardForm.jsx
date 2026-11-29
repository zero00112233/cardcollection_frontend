
import { useState, useId } from "react";
import "./AdminCardForm.css";

/* =========================================
   Űrlapmezők
   ========================================= */

const FORM_SECTIONS = [
  {
    title: "Alapadatok",
    fields: [
      {
        name: "card_id",
        label: "Gyűjteményi azonosító",
        required: true,
      },
      {
        name: "name",
        label: "Pakli megnevezése",
        required: true,
      },
      {
        name: "manufacturer",
        label: "Gyártó",
      },
      {
        name: "manufacturer_short",
        label: "Gyártó rövid neve",
      },
      {
        name: "country",
        label: "Ország",
      },
      {
        name: "city",
        label: "Város",
      },
      {
        name: "year",
        label: "Évszám",
        type: "number",
        max: 65535,
      },
      {
        name: "signetta",
        label: "Gyártói jelzés",
      },
    ],
  },
  {
    title: "Technikai adatok",
    fields: [
      {
        name: "card_count",
        label: "Lapok száma",
        type: "number",
      },
      {
        name: "joker",
        label: "Jokerek száma",
        type: "number",
      },
      {
        name: "extra_cards",
        label: "Extra lapok",
        type: "number",
      },
      {
        name: "suit",
        label: "Színrendszer",
      },
      {
        name: "index",
        label: "Index",
      },
      {
        name: "size",
        label: "Méret",
      },
      {
        name: "type1",
        label: "Típus",
      },
      {
        name: "type2",
        label: "Altípus",
      },
    ],
  },
  {
    title: "Történeti leírás",
    fields: [
      {
        name: "description",
        label: "A pakli története és ismertetése",
        type: "textarea",
      },
    ],
  },
];

const ALL_FIELDS = FORM_SECTIONS.flatMap(
  (section) => section.fields
);

/* =========================================
   Kezdeti értékek
   ========================================= */

function createInitialValues(initialValues) {
  return Object.fromEntries(
    ALL_FIELDS.map((field) => [
      field.name,
      String(initialValues[field.name] ?? ""),
    ])
  );
}

/* =========================================
   Adatok előkészítése mentéshez
   ========================================= */

function preparePayload(values) {
  return Object.fromEntries(
    ALL_FIELDS.map((field) => {
      const value = values[field.name].trim();

      if (value === "") {
        return [field.name, null];
      }

      if (field.type === "number") {
        return [field.name, Number(value)];
      }

      return [field.name, value];
    })
  );
}

/* =========================================
   Hibaüzenetek
   ========================================= */

function getSaveError(error) {
  switch (error.response?.status) {
    case 401:
      return "A munkameneted lejárt. Jelentkezz be újra.";

    case 403:
      return "Nincs jogosultságod a pakli mentéséhez.";

    case 419:
      return "A munkamenet ellenőrzése sikertelen. Próbáld meg újra.";

    case 422:
      return "Ellenőrizd a megadott adatokat.";

    default:
      return "A mentés eredménye nem ellenőrizhető. Újabb próbálkozás előtt ellenőrizd a paklilistát.";
  }
}

/* =========================================
   Közös pakliűrlap
   ========================================= */

function AdminCardForm({
  initialValues = {},
  onSave,
  onCancel,
  submitLabel = "Pakli mentése",
  lockCardId = false,
  children,
}) {
  const formId = useId();
  const [values, setValues] = useState(
    () => createInitialValues(initialValues)
  );

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});

  /* Mező módosítása */

  function handleChange(event) {
    const { name, value } = event.target;

    setValues((previous) => ({
      ...previous,
      [name]: value,
    }));

    setFieldErrors((previous) => ({
      ...previous,
      [name]: undefined,
    }));

    setError("");
  }

  /* Mentés */

  async function handleSubmit(event) {
    event.preventDefault();

    if (saving) return;

    setError("");
    setFieldErrors({});

    const payload = preparePayload(values);

    const errors = {};

    if (!payload.card_id) {
      errors.card_id = [
        "A gyűjteményi azonosító megadása kötelező.",
      ];
    } else if (
      /[\\/]/.test(payload.card_id) ||
      [".", ".."].includes(payload.card_id)
    ) {
      errors.card_id = [
        "Az azonosító nem tartalmazhat perjelet.",
      ];
    }

    if (!payload.name) {
      errors.name = [
        "A pakli megnevezése kötelező.",
      ];
    }

    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      setError("Ellenőrizd a kötelező mezőket.");
      return;
    }

    setSaving(true);

    try {
      await onSave(payload);
    } catch (error) {
      if (error.response?.status === 422) {
        setFieldErrors(
          error.response.data?.errors ?? {}
        );
      }

      setError(getSaveError(error));
    } finally {
      setSaving(false);
    }
  }

  /* Űrlap megjelenítése */

  return (
    <div className="admin-card-form">
      <form
        id={formId}
        className="admin-card-form-fields"
        onSubmit={handleSubmit}
      >

        <p className="admin-form-required-note">
          A *-gal jelölt mezők kitöltése kötelező.
        </p>

        {FORM_SECTIONS.map((section) => (

          <fieldset
            key={section.title}
            className="admin-form-section"
            disabled={saving}
          >

            <legend>{section.title}</legend>

            <div className="admin-form-grid">

              {section.fields.map((field) => {

                const message =
                  fieldErrors[field.name]?.[0];

                const inputId =
                  `admin-form-${field.name}`;

                const commonProps = {
                  id: inputId,
                  name: field.name,
                  value: values[field.name],
                  onChange: handleChange,
                  required: field.required,
                  "aria-invalid": Boolean(message),
                  "aria-describedby": message
                    ? `${inputId}-error`
                    : undefined,
                };

                return (
                  <div
                    key={field.name}
                    className={`admin-form-field ${
                      field.type === "textarea"
                        ? "admin-form-full-width"
                        : ""
                    }`}
                  >

                    <label htmlFor={inputId}>
                      {field.label}

                      {field.required && (
                        <span className="admin-required">
                          {" *"}
                        </span>
                      )}
                    </label>

                    {field.type === "textarea" ? (

                      <textarea
                        {...commonProps}
                        rows={7}
                        maxLength={20000}
                        placeholder="A pakli története, érdekességei..."
                      />

                    ) : (

                      <input
                        {...commonProps}
                          readOnly={lockCardId && field.name === "card_id"}
                        type={field.type || "text"}
                        min={
                          field.type === "number"
                            ? 0
                            : undefined
                        }
                        max={field.max}
                        step={
                          field.type === "number"
                            ? 1
                            : undefined
                        }
                        maxLength={
                          field.type === "number"
                            ? undefined
                            : 255
                        }
                      />

                    )}

                    {message && (
                      <small
                        id={`${inputId}-error`}
                        className="admin-form-field-error"
                      >
                        {message}
                      </small>
                    )}

                  </div>
                );
              })}

            </div>

          </fieldset>

        ))}

      </form>

      {children}

      {error && (
        <div
          className="admin-form-error"
          role="alert"
        >
          {error}
        </div>
      )}

      <div className="admin-form-actions">

        <button
          type="button"
          className="admin-form-cancel"
          onClick={onCancel}
          disabled={saving}
        >
          Mégse
        </button>

        <button
          type="submit"
          form={formId}
          className="btn btn-collection admin-form-save"
          disabled={saving}
        >
          {saving && (
            <span
              className="spinner-border spinner-border-sm"
              aria-hidden="true"
            />
          )}

          {saving ? "Mentés folyamatban..." : submitLabel}
        </button>

      </div>

    </div>
  );
}

export default AdminCardForm;
