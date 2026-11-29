
import { useContext, useEffect, useState } from "react";
import MyAxios from "../../api/MyAxios";
import { ApiContext } from "../../api/Context/apiContext";
import { formatSalePrice } from "../../api/utils/formatSalePrice";

import "./AdminForSalePage.css";

/* =========================================
   Keresés előkészítése
   ========================================= */

function normalize(value) {
  return String(value ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

/* =========================================
   Űrlap kezdeti értékei
   ========================================= */

function createDraft(card) {
  return {
    is_for_sale: card.is_for_sale === true,
    price: String(card.price ?? ""),
    currency: ["HUF", "EUR", "USD"].includes(card.currency)
      ? card.currency
      : "HUF",
  };
}

/* =========================================
   Eladó paklik kezelése
   ========================================= */

function AdminForSalePage() {

  const { refreshForSaleCards } = useContext(ApiContext);

  const [cards, setCards] = useState([]);
  const [search, setSearch] = useState("");
  const [onlyForSale, setOnlyForSale] = useState(false);

  const [selectedId, setSelectedId] = useState(null);
  const [draft, setDraft] = useState(null);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [loadError, setLoadError] = useState("");
  const [message, setMessage] = useState(null);
  const [attempt, setAttempt] = useState(0);

  /* =====================================
     Paklik betöltése
     ===================================== */

  useEffect(() => {
    const controller = new AbortController();

    setLoading(true);
    setLoadError("");

    MyAxios.get("/api/cards", {
      signal: controller.signal,
      timeout: 15000,
    })
      .then(({ data }) => {

        if (controller.signal.aborted) return;

        if (!Array.isArray(data)) {
          throw new Error("Érvénytelen API-válasz.");
        }

        setCards(data);

      })
      .catch(() => {

        if (controller.signal.aborted) return;

        setLoadError(
          "A paklik betöltése nem sikerült."
        );

      })
      .finally(() => {

        if (!controller.signal.aborted) {
          setLoading(false);
        }

      });

    return () => controller.abort();

  }, [attempt]);

  /* =====================================
     Keresés és szűrés
     ===================================== */

  const searchWords = normalize(search)
    .split(/\s+/)
    .filter(Boolean);

  const filteredCards = cards
    .filter((card) => {

      if (onlyForSale && card.is_for_sale !== true) {
        return false;
      }

      const text = normalize([
        card.card_id,
        card.name,
        card.manufacturer,
        card.manufacturer_short,
        card.country,
        card.year,
      ].join(" "));

      return searchWords.every(
        (word) => text.includes(word)
      );

    })
    .sort((a, b) =>
      a.card_id.localeCompare(b.card_id, "hu", {
        numeric: true,
        sensitivity: "base",
      })
    );

  const saleCount = cards.filter(
    (card) => card.is_for_sale === true
  ).length;

  const selectedCard = cards.find(
    (card) => card.card_id === selectedId
  );

  const hasChanges = Boolean(
    selectedCard &&
    draft &&
    JSON.stringify(draft) !==
      JSON.stringify(createDraft(selectedCard))
  );

  /* =====================================
     Pakli kiválasztása
     ===================================== */

  function handleSelect(card) {

    if (saving || selectedId === card.card_id) {
      return;
    }

    if (
      hasChanges &&
      !window.confirm(
        "Vannak nem mentett módosításaid. Biztosan másik paklit választasz?"
      )
    ) {
      return;
    }

    setSelectedId(card.card_id);
    setDraft(createDraft(card));
    setMessage(null);
  }

  /* =====================================
     Mezők módosítása
     ===================================== */

  function handleChange(name, value) {

    setDraft((previous) => ({
      ...previous,
      [name]: value,
    }));

    setMessage(null);
  }

  /* =====================================
     Értékesítési adatok mentése
     ===================================== */

  async function handleSave(event) {

    event.preventDefault();

    if (
      !selectedCard ||
      !draft ||
      saving ||
      !hasChanges
    ) {
      return;
    }

    const normalizedPrice = draft.price
      .trim()
      .replace(",", ".");

    let price = null;

    // Nem kötelező árat megadni

    if (draft.is_for_sale && normalizedPrice !== "") {

      if (
        !/^\d{1,10}(\.\d{1,2})?$/.test(normalizedPrice) ||
        Number(normalizedPrice) <= 0 ||
        Number(normalizedPrice) > 9999999999.99
      ) {
        setMessage({
          type: "danger",
          text: "Adj meg érvényes, pozitív árat, legfeljebb két tizedesjeggyel.",
        });

        return;
      }

      price = normalizedPrice;
    }

    const payload = {
      is_for_sale: draft.is_for_sale,
      price: price,
      currency: draft.currency,
    };

    setSaving(true);
    setMessage(null);

    try {

      await MyAxios.get("/sanctum/csrf-cookie", {
        timeout: 15000,
      });

      await MyAxios.patch(
        `/api/cards/${encodeURIComponent(selectedId)}`,
        payload,
        {
          adminRequest: true,
          timeout: 15000,
        }
      );

      // A helyi paklilista frissítése

      setCards((previous) =>
        previous.map((card) =>
          card.card_id === selectedId
            ? { ...card, ...payload }
            : card
        )
      );

      setDraft(createDraft(payload));

      // A nyilvános Eladó paklik lista frissítése

      refreshForSaleCards?.();

      setMessage({
        type: "success",
        text: "Az értékesítési adatok sikeresen mentve.",
      });

    } catch (error) {

      let text;

      switch (error.response?.status) {

        case 401:
          text =
            "A munkameneted lejárt. Jelentkezz be újra.";
          break;

        case 403:
          text =
            "Nincs jogosultságod a módosításhoz.";
          break;

        case 404:
          text =
            "A kiválasztott pakli nem található.";
          break;

        case 419:
          text =
            "A munkamenet ellenőrzése sikertelen.";
          break;

        case 422:
          text =
            error.response.data?.errors?.price?.[0] ||
            error.response.data?.message ||
            "Ellenőrizd a megadott adatokat.";
          break;

        default:
          text =
            "A mentés eredménye nem ellenőrizhető. Újabb próbálkozás előtt frissítsd az oldalt.";
      }

      setMessage({
        type: "danger",
        text,
      });

    } finally {
      setSaving(false);
    }
  }

  /* =====================================
     Megjelenítés
     ===================================== */

  return (
    <section className="admin-sale-page">

      <header className="admin-page-header">

        <p className="admin-page-eyebrow">
          Gyűjteménykezelés
        </p>

        <h1>Eladó paklik kezelése</h1>

        <p>
          Jelöld meg az eladásra szánt paklikat,
          és add meg értékesítési adataikat.
        </p>

      </header>

      {loading ? (

        <div className="admin-cards-status" role="status">

          <div className="spinner-border" />

          <p>Paklik betöltése...</p>

        </div>

      ) : loadError ? (

        <div className="admin-cards-status" role="alert">

          <p>{loadError}</p>

          <button
            type="button"
            className="btn btn-collection"
            onClick={() =>
              setAttempt((previous) => previous + 1)
            }
          >
            Újrapróbálkozás
          </button>

        </div>

      ) : (

        <>

          {/* Keresés és szűrés */}

          <div className="admin-sale-toolbar">

            <label htmlFor="sale-search">
              Paklik keresése
            </label>

            <input
              id="sale-search"
              type="search"
              placeholder="Azonosító, név, gyártó..."
              value={search}
              onChange={(event) =>
                setSearch(event.target.value)
              }
            />

            <label className="admin-sale-checkbox">

              <input
                type="checkbox"
                checked={onlyForSale}
                onChange={(event) =>
                  setOnlyForSale(event.target.checked)
                }
              />

              Csak az eladó paklik megjelenítése

            </label>

            <p>
              {filteredCards.length} találat ·
              {" "}{saleCount} eladó pakli
            </p>

          </div>

          <div className="admin-sale-layout">

            {/* Paklilista */}

            <div className="admin-sale-list">

              {filteredCards.length === 0 ? (

                <p className="admin-sale-empty">
                  Nincs megjeleníthető pakli.
                </p>

              ) : (

                filteredCards.map((card) => (

                  <button
                    key={card.card_id}
                    type="button"
                    className={`admin-sale-row ${
                      selectedId === card.card_id
                        ? "is-selected"
                        : ""
                    }`}
                    aria-pressed={
                      selectedId === card.card_id
                    }
                    disabled={saving}
                    onClick={() => handleSelect(card)}
                  >

                    <div className="admin-sale-card-info">

                      <small>{card.card_id}</small>

                      <strong>{card.name}</strong>

                      <span>
                        {card.manufacturer_short ||
                          card.manufacturer ||
                          "Ismeretlen gyártó"}
                      </span>

                    </div>

                    <div className="admin-sale-row-status">

                      {card.is_for_sale === true ? (

                        <>
                          <span className="admin-sale-badge">
                            Eladó
                          </span>

                          <small>
                            {formatSalePrice(
                              card.price,
                              card.currency
                            )}
                          </small>
                        </>

                      ) : (

                        <small>Nem eladó</small>

                      )}

                    </div>

                  </button>

                ))

              )}

            </div>

            {/* Értékesítési beállítások */}

            <div className="admin-sale-editor">

              {!selectedCard || !draft ? (

                <div className="admin-sale-empty">

                  <span aria-hidden="true">♦</span>

                  <p>
                    Válassz ki egy paklit
                    az értékesítési adatok módosításához.
                  </p>

                </div>

              ) : (

                <form onSubmit={handleSave}>

                  <small>{selectedCard.card_id}</small>

                  <h2>{selectedCard.name}</h2>

                  <fieldset disabled={saving}>

                    <label className="admin-sale-checkbox">

                      <input
                        type="checkbox"
                        checked={draft.is_for_sale}
                        onChange={(event) =>
                          handleChange(
                            "is_for_sale",
                            event.target.checked
                          )
                        }
                      />

                      A pakli eladó

                    </label>

                    {draft.is_for_sale ? (

                      <>

                        <div className="admin-sale-price-fields">

                          <div>

                            <label htmlFor="sale-price">
                              Eladási ár
                            </label>

                            <input
                              id="sale-price"
                              type="text"
                              inputMode="decimal"
                              placeholder="Opcionális"
                              value={draft.price}
                              onChange={(event) =>
                                handleChange(
                                  "price",
                                  event.target.value
                                )
                              }
                            />

                          </div>

                          <div>

                            <label htmlFor="sale-currency">
                              Pénznem
                            </label>

                            <select
                              id="sale-currency"
                              value={draft.currency}
                              onChange={(event) =>
                                handleChange(
                                  "currency",
                                  event.target.value
                                )
                              }
                            >

                              <option value="HUF">
                                HUF – Forint
                              </option>

                              <option value="EUR">
                                EUR – Euró
                              </option>

                              <option value="USD">
                                USD – Dollár
                              </option>

                            </select>

                          </div>

                        </div>

                        <p className="admin-sale-help">
                          Üres ár esetén a nyilvános
                          oldalon az „Ár megegyezés
                          szerint” felirat jelenik meg.
                        </p>

                      </>

                    ) : (

                      <p className="admin-sale-help">
                        A pakli nem jelenik meg az eladó
                        paklik között. Mentéskor az
                        eladási ár is törlődik.
                      </p>

                    )}

                  </fieldset>

                  {message && (

                    <div
                      className={`alert alert-${message.type}`}
                      role={
                        message.type === "success"
                          ? "status"
                          : "alert"
                      }
                    >
                      {message.text}
                    </div>

                  )}

                  <button
                    type="submit"
                    className="btn btn-collection"
                    disabled={!hasChanges || saving}
                  >
                    {saving
                      ? "Mentés folyamatban..."
                      : "Módosítások mentése"}
                  </button>

                </form>

              )}

            </div>

          </div>

        </>

      )}

    </section>
  );
}

export default AdminForSalePage;
