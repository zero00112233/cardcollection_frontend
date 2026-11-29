
import { useEffect, useState } from "react";
import MyAxios from "../../api/MyAxios";

import "./AdminFeaturedCardsPage.css";

const MAX_FEATURED = 3;

const API_URL = (
  import.meta.env.VITE_API_URL ||
  MyAxios.defaults.baseURL ||
  "http://localhost:8000"
).replace(/\/+$/, "");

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
   Borítókép elérési útja
   ========================================= */

function getCoverUrl(path) {
  const filename = String(path ?? "").trim();

  if (
    !filename ||
    filename.toLowerCase() === "card.jpg" ||
    /[\\:]/.test(filename)
  ) {
    return null;
  }

  const parts = filename.split("/");

  if (parts.some(
    (part) => ["", ".", ".."].includes(part)
  )) {
    return null;
  }

  return `${API_URL}/img/${
    parts.map(encodeURIComponent).join("/")
  }`;
}

/* =========================================
   Kiválasztható pakli
   ========================================= */

function FeaturedCardItem({
  card,
  order,
  disabled,
  onSelect,
}) {
  const [failed, setFailed] = useState(false);

  const selected = order > 0;
  const imageUrl = getCoverUrl(card.cover_image);

  return (
    <button
      type="button"
      className={`admin-featured-card ${
        selected ? "is-selected" : ""
      }`}
      aria-pressed={selected}
      disabled={disabled}
      onClick={() => onSelect(card.card_id)}
    >

      <div className="admin-featured-image">

        {imageUrl && !failed ? (

          <img
            src={imageUrl}
            alt=""
            loading="lazy"
            onError={() => setFailed(true)}
          />

        ) : (

          <span aria-hidden="true">♠</span>

        )}

      </div>

      <div className="admin-featured-card-info">

        <span className="admin-featured-id">
          {card.card_id}
        </span>

        <h3>{card.name}</h3>

        <p>
          {[
            card.manufacturer_short ||
              card.manufacturer,
            card.year,
          ].filter(Boolean).join(" · ")}
        </p>

      </div>

      <div className="admin-featured-card-status">

        {selected ? (
          <span>★ {order}. kiemelt</span>
        ) : (
          <span>Nincs kijelölve</span>
        )}

      </div>

    </button>
  );
}

/* =========================================
   Kiemelt paklik kezelése
   ========================================= */

function AdminFeaturedCardsPage() {
  const [cards, setCards] = useState([]);

  const [selectedIds, setSelectedIds] =
    useState([]);

  const [savedIds, setSavedIds] =
    useState([]);

  const [search, setSearch] = useState("");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [loadError, setLoadError] = useState("");
  const [message, setMessage] = useState(null);

  const [attempt, setAttempt] = useState(0);

  /* =====================================
     Paklik és jelenlegi kiemelések
     betöltése
     ===================================== */

  useEffect(() => {
    const controller = new AbortController();

    setLoading(true);
    setLoadError("");
    setMessage(null);

    async function loadCards() {
      try {
        const [allResponse, featuredResponse] =
          await Promise.all([

            MyAxios.get("/api/cards", {
              signal: controller.signal,
              timeout: 15000,
            }),

            MyAxios.get("/api/featured-cards", {
              signal: controller.signal,
              timeout: 15000,
            }),

          ]);

        if (controller.signal.aborted) return;

        if (
          !Array.isArray(allResponse.data) ||
          !Array.isArray(featuredResponse.data)
        ) {
          throw new Error("Érvénytelen API-válasz.");
        }

        const allCards = allResponse.data;

        const featuredIds = featuredResponse.data
          .map((card) => card.card_id);

        if (
          featuredIds.length > MAX_FEATURED ||
          new Set(featuredIds).size !== featuredIds.length ||
          featuredIds.some(
            (id) => !allCards.some(
              (card) => card.card_id === id
            )
          )
        ) {
          throw new Error("Érvénytelen kiemelési adatok.");
        }

        setCards(allCards);
        setSelectedIds(featuredIds);
        setSavedIds(featuredIds);

      } catch (error) {
        if (controller.signal.aborted) return;

        setLoadError(
          "A paklik betöltése nem sikerült."
        );

      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    loadCards();

    return () => controller.abort();

  }, [attempt]);

  /* =====================================
     Pakli kijelölése
     ===================================== */

  function handleSelect(cardId) {
    if (saving) return;

    setMessage(null);

    setSelectedIds((previous) => {

      if (previous.includes(cardId)) {
        return previous.filter(
          (id) => id !== cardId
        );
      }

      if (previous.length >= MAX_FEATURED) {
        return previous;
      }

      return [...previous, cardId];
    });
  }

  /* =====================================
     Keresés
     ===================================== */

  const searchWords = normalize(search)
    .split(/\s+/)
    .filter(Boolean);

  const filteredCards = cards
    .filter((card) => {

      const searchableText = normalize([
        card.card_id,
        card.name,
        card.manufacturer,
        card.manufacturer_short,
        card.country,
        card.year,
      ].join(" "));

      return searchWords.every(
        (word) => searchableText.includes(word)
      );

    })
    .sort((a, b) =>
      a.card_id.localeCompare(b.card_id, "hu", {
        numeric: true,
        sensitivity: "base",
      })
    );

  const hasChanges =
    JSON.stringify(selectedIds) !==
    JSON.stringify(savedIds);

  const canSave =
    selectedIds.length === MAX_FEATURED &&
    hasChanges &&
    !saving;

  /* =====================================
     Kiemelések mentése
     ===================================== */

  async function handleSave() {
    if (!canSave) return;

    setSaving(true);
    setMessage(null);

    try {

      await MyAxios.get("/sanctum/csrf-cookie", {
        timeout: 15000,
      });

      const { data } = await MyAxios.put(
        "/api/featured-cards",
        {
          card_ids: selectedIds,
        },
        {
          adminRequest: true,
          timeout: 15000,
        }
      );

      if (!Array.isArray(data?.data)) {
        throw new Error("Érvénytelen API-válasz.");
      }

      const updatedIds = data.data.map(
        (card) => card.card_id
      );

      if (
        JSON.stringify(updatedIds) !==
        JSON.stringify(selectedIds)
      ) {
        throw new Error("Eltérő kiemelési adatok.");
      }

      setSelectedIds(updatedIds);
      setSavedIds(updatedIds);

      setMessage({
        type: "success",
        text: "A kiemelt paklik sikeresen módosítva.",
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

        case 419:
          text =
            "A munkamenet ellenőrzése sikertelen.";
          break;

        case 422:
          text =
            error.response.data?.message ||
            "Pontosan három létező paklit kell kiválasztani.";
          break;

        default:
          text =
            "A mentés eredménye nem ellenőrizhető. Frissítsd az oldalt.";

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
    <section className="admin-featured-page">

      <header className="admin-page-header">

        <p className="admin-page-eyebrow">
          Gyűjteménykezelés
        </p>

        <h1>Kiemelt paklik</h1>

        <p>
          Válaszd ki a főoldalon megjelenő
          három kártyapaklit.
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

          {/* Aktuális kijelölések */}

          <div className="admin-featured-summary">

            <h2>
              Kiválasztva: {selectedIds.length} / 3
            </h2>

            <div className="admin-featured-selected">

              {selectedIds.map((id, index) => (

                <span key={id}>
                  {index + 1}. {id}
                </span>

              ))}

            </div>

            <p>
              {selectedIds.length === MAX_FEATURED
                ? "Új pakli kiválasztásához először vegyél ki egyet a kijelölésből."
                : `Még ${MAX_FEATURED - selectedIds.length} paklit választhatsz.`}
            </p>

          </div>

          {/* Keresőmező */}

          <div className="admin-featured-search">

            <label htmlFor="featured-search">
              Paklik keresése
            </label>

            <input
              id="featured-search"
              type="search"
              placeholder="Azonosító, név, gyártó..."
              value={search}
              onChange={(event) =>
                setSearch(event.target.value)
              }
            />

            <span>
              {filteredCards.length} pakli
            </span>

          </div>

          {/* Kiválasztható paklik */}

          {filteredCards.length === 0 ? (

            <div className="admin-cards-status">
              Nincs a keresésnek megfelelő pakli.
            </div>

          ) : (

            <div className="admin-featured-grid">

              {filteredCards.map((card) => {

                const order =
                  selectedIds.indexOf(card.card_id) + 1;

                return (
                  <FeaturedCardItem
                    key={card.card_id}
                    card={card}
                    order={order}
                    onSelect={handleSelect}
                    disabled={
                      saving ||
                      (
                        order === 0 &&
                        selectedIds.length >= MAX_FEATURED
                      )
                    }
                  />
                );

              })}

            </div>

          )}

          {/* Mentés */}

          <div className="admin-featured-actions">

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
              type="button"
              className="btn btn-collection"
              disabled={!canSave}
              onClick={handleSave}
            >

              {saving
                ? "Mentés folyamatban..."
                : "Kiemelések mentése"}

            </button>

          </div>

        </>

      )}

    </section>
  );
}

export default AdminFeaturedCardsPage;
