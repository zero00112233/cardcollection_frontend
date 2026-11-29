
import { useEffect, useMemo, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import MyAxios from "../../api/MyAxios";
import Modal from "react-bootstrap/Modal";
import "./AdminCardsPage.css";

const PAGE_SIZE = 25;

const API_URL = MyAxios.defaults.baseURL.replace(/\/+$/, "");

/* =========================================
   Kereshető mezők
   ========================================= */

const SEARCH_FIELDS = [
  "card_id",
  "name",
  "manufacturer",
  "manufacturer_short",
  "country",
  "city",
  "year",
  "type1",
  "type2",
];

/* =========================================
   Keresési szöveg normalizálása
   ========================================= */

function normalizeText(value) {
  return String(value ?? "")
    .toLocaleLowerCase("hu-HU")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim();
}

/* =========================================
   Borítókép
   ========================================= */

function CardThumbnail({ card }) {
  const [failed, setFailed] = useState(false);

  const filename = String(card.cover_image ?? "").trim();

  const hasImage =
    filename !== "" &&
    filename !== "." &&
    filename !== ".." &&
    filename.toLowerCase() !== "card.jpg" &&
    !/[\\/]/.test(filename) &&
    !failed;

  return (
    <div className="admin-card-thumbnail">

      {hasImage ? (
        <img
          src={`${API_URL}/img/${encodeURIComponent(filename)}`}
          alt={card.name}
          loading="lazy"
          onError={() => setFailed(true)}
        />
      ) : (
        <span aria-hidden="true">♠</span>
      )}

    </div>
  );
}

/* =========================================
   Adminisztrációs paklilista
   ========================================= */

function AdminCardsPage() {
    const location = useLocation();
  const [cards, setCards] = useState([]);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState("");
  const [deletedCard, setDeletedCard] = useState("");
  /* =====================================
     Paklik lekérése
     ===================================== */

  useEffect(() => {
    const controller = new AbortController();

    setLoading(true);
    setError("");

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

        setError("A paklik betöltése nem sikerült.");
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      });

    return () => controller.abort();

  }, [attempt]);

  /* =====================================
     Keresés és rendezés
     ===================================== */

  const filteredCards = useMemo(() => {
    const query = normalizeText(search);

    const words = query
      .split(/\s+/)
      .filter(Boolean);

    return cards
      .filter((card) => {

        const searchableText = SEARCH_FIELDS
          .map((field) => normalizeText(card[field]))
          .join(" ");

        return words.every((word) =>
          searchableText.includes(word)
        );

      })
      .sort((a, b) =>
        String(a.card_id).localeCompare(
          String(b.card_id),
          "hu-HU",
          {
            numeric: true,
            sensitivity: "base",
          }
        )
      );

  }, [cards, search]);

  /* =====================================
     Lapozás
     ===================================== */

  const pageCount = Math.max(
    1,
    Math.ceil(filteredCards.length / PAGE_SIZE)
  );

  const currentPage = Math.min(page, pageCount);

  const startIndex = (currentPage - 1) * PAGE_SIZE;

  const displayedCards = filteredCards.slice(
    startIndex,
    startIndex + PAGE_SIZE
  );

  /* =====================================
     Felület
     ===================================== */

/* =====================================
   Pakli törlése
   ===================================== */

function openDeleteModal(card) {
  setDeleteError("");
  setDeletedCard("");
  setDeleteTarget(card);
}

function closeDeleteModal() {
  if (deleting) return;

  if (deleteError) {
    setAttempt((previous) => previous + 1);
  }

  setDeleteTarget(null);
  setDeleteError("");
}

async function handleDelete() {
  if (!deleteTarget || deleting || deleteError) return;

  const cardId = deleteTarget.card_id;

  setDeleting(true);
  setDeleteError("");

  try {
    await MyAxios.get("/sanctum/csrf-cookie", {
      timeout: 15000,
    });

    await MyAxios.delete(
      `/api/cards/${encodeURIComponent(cardId)}`,
      {
        adminRequest: true,
        timeout: 15000,
      }
    );

    // A törölt pakli eltávolítása a listából

    setCards((previous) =>
      previous.filter(
        (card) => card.card_id !== cardId
      )
    );

    // Lapozás korrigálása

    setPage((previous) =>
      Math.min(
        previous,
        Math.max(
          1,
          Math.ceil(
            (filteredCards.length - 1) / PAGE_SIZE
          )
        )
      )
    );

    // Sikeres törlés visszajelzése

    setDeletedCard(cardId);
    setDeleteTarget(null);

  } catch (error) {

    switch (error.response?.status) {
      case 401:
        setDeleteError(
          "A munkameneted lejárt. Jelentkezz be újra."
        );
        break;

      case 403:
        setDeleteError(
          "Nincs jogosultságod a pakli törléséhez."
        );
        break;

      case 404:
        setDeleteError(
          "A pakli már nem található."
        );
        break;

      case 419:
        setDeleteError(
          "A munkamenet ellenőrzése sikertelen."
        );
        break;

      default:
        setDeleteError(
          "A törlés eredménye nem ellenőrizhető. Frissítsd a listát."
        );
    }

  } finally {
    setDeleting(false);
  }
}

  return (
    <section className="admin-cards-page">

      {/* Fejléc */}

      <header className="admin-page-header">

        <p className="admin-page-eyebrow">
          Gyűjteménykezelés
        </p>

        <h1>Paklik kezelése</h1>

        <p>
          A gyűjteményben található kártyapaklik kezelése.
        </p>

      </header>

      {location.state?.createdCard && (
  <div className="alert alert-success" role="status">
    A(z) {location.state.createdCard} azonosítójú
    pakli sikeresen létrejött.
  </div>
  
)}

{location.state?.updatedCard && (
  <div className="alert alert-success" role="status">
    A(z) {location.state.updatedCard} azonosítójú
    pakli módosításai sikeresen mentésre kerültek.
  </div>
)}
{deletedCard && (
  <div className="alert alert-success" role="status">
    A(z) {deletedCard} azonosítójú pakli
    sikeresen törlésre került.
  </div>
)}

      {/* Eszköztár */}

      <div className="admin-cards-toolbar">

        <div className="admin-cards-search">

          <label htmlFor="admin-card-search">
            Paklik keresése
          </label>

          <input
            id="admin-card-search"
            type="search"
            value={search}
            onChange={(event) => {
              setSearch(event.target.value);
              setPage(1);
            }}
            placeholder="Név, azonosító, gyártó, évszám..."
          />

        </div>

      <Link
  to="/admin/cards/new"
  className="btn btn-collection admin-add-card"
>
  ＋ Új pakli felvétele
</Link>

      </div>

      {/* Betöltés és hibakezelés */}

      {loading ? (

        <div className="admin-cards-status" role="status">

          <div className="spinner-border" />

          <p>Paklik betöltése...</p>

        </div>

      ) : error ? (

        <div className="admin-cards-status" role="alert">

          <p>{error}</p>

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

      ) : filteredCards.length === 0 ? (

        <div className="admin-cards-status">

          <span className="admin-empty-symbol">
            ♠
          </span>

          <h2>Nincs találat</h2>

          <p>
            {search.trim()
              ? "Nincs a keresésnek megfelelő pakli."
              : "A gyűjtemény jelenleg üres."}
          </p>

          {search && (
            <button
              type="button"
              className="btn btn-collection"
              onClick={() => {
                setSearch("");
                setPage(1);
              }}
            >
              Keresés törlése
            </button>
          )}

        </div>

      ) : (

        <>

          {/* Találatok száma */}

          <p className="admin-cards-count" role="status">

            {startIndex + 1}–
            {startIndex + displayedCards.length}
            {" / "}
            {filteredCards.length} pakli

          </p>

          {/* Paklik listája */}

          <div className="admin-cards-list">

            {displayedCards.map((card) => (

              <article
                key={card.card_id}
                className="admin-card-row"
              >

                <CardThumbnail
                  key={card.cover_image}
                  card={card}
                />

                <div className="admin-card-information">

                  <div className="admin-card-id">
                    {card.card_id}
                  </div>

                  <h2>{card.name}</h2>

                  <p className="admin-card-meta">
                    {[
                      card.manufacturer_short ||
                        card.manufacturer,
                      card.country,
                      card.year > 0 ? card.year : null,
                    ]
                      .filter(Boolean)
                      .join(" · ")}
                  </p>

                  {card.is_for_sale === true && (
                    <span className="admin-card-sale-badge">
                      Eladó
                    </span>
                  )}

                </div>

                <div className="admin-card-actions">

                 <Link
  to={`/admin/cards/${encodeURIComponent(card.card_id)}/edit`}
  className="admin-card-edit"
>
  ✎ Szerkesztés
</Link>

                 <button
  type="button"
  className="admin-card-delete"
  onClick={() => openDeleteModal(card)}
  aria-label={`${card.name} törlése`}
>
  Törlés
</button>

                </div>

              </article>

            ))}

          </div>

          {/* Lapozás */}

          {pageCount > 1 && (

            <nav
              className="admin-cards-pagination"
              aria-label="Paklilista lapozása"
            >

              <button
                type="button"
                disabled={currentPage === 1}
                onClick={() =>
                  setPage(currentPage - 1)
                }
              >
                ← Előző
              </button>

              <span>
                {currentPage} / {pageCount}. oldal
              </span>

              <button
                type="button"
                disabled={currentPage === pageCount}
                onClick={() =>
                  setPage(currentPage + 1)
                }
              >
                Következő →
              </button>

            </nav>

          )}

        </>

      )}

{/* =====================================
    Törlés megerősítése
    ===================================== */}

<Modal
  show={Boolean(deleteTarget)}
  onHide={closeDeleteModal}
  centered
  backdrop="static"
  keyboard={!deleting}
  className="admin-delete-modal"
  aria-labelledby="admin-delete-title"
>

  <Modal.Header closeButton={!deleting}>

    <Modal.Title id="admin-delete-title">
      Pakli törlése
    </Modal.Title>

  </Modal.Header>

  <Modal.Body>

    <p>
      Biztosan törölni szeretnéd a következő paklit?
    </p>

    {deleteTarget && (

      <div className="admin-delete-card-info">

        <span className="admin-delete-card-id">
          {deleteTarget.card_id}
        </span>

        <h3>{deleteTarget.name}</h3>

      </div>

    )}

    <p className="admin-delete-warning">
      A pakli törlése végleges,
      és nem vonható vissza!
    </p>

    {deleteError && (

      <div
        className="admin-delete-error"
        role="alert"
      >
        {deleteError}
      </div>

    )}

  </Modal.Body>

  <Modal.Footer>

    <button
      type="button"
      className="admin-delete-cancel"
      onClick={closeDeleteModal}
      disabled={deleting}
    >
      {deleteError
        ? "Bezárás és frissítés"
        : "Mégse"}
    </button>

    <button
      type="button"
      className="admin-delete-confirm"
      onClick={handleDelete}
      disabled={deleting || Boolean(deleteError)}
    >

      {deleting && (
        <span
          className="spinner-border spinner-border-sm"
          aria-hidden="true"
        />
      )}

      {deleting
        ? "Törlés folyamatban..."
        : "Végleges törlés"}

    </button>

  </Modal.Footer>

</Modal>

    </section>
  );
}

export default AdminCardsPage;
