
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import AdminCardImages from "./AdminCardImages";

import MyAxios from "../../api/MyAxios";
import AdminCardForm from "./AdminCardForm";

function AdminEditCardPage() {
  const { cardId } = useParams();

  return (
    <AdminEditCard
      key={cardId}
      cardId={cardId}
    />
  );
}

function AdminEditCard({ cardId }) {
  const navigate = useNavigate();

  const [card, setCard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);

  const endpoint =
    `/api/cards/${encodeURIComponent(cardId)}`;

  /* =====================================
     Pakli adatainak betöltése
     ===================================== */

  useEffect(() => {
    const controller = new AbortController();

    setLoading(true);
    setError("");

    MyAxios.get(endpoint, {
      signal: controller.signal,
      timeout: 15000,
    })
      .then(({ data }) => {
        if (controller.signal.aborted) return;

        if (!data || data.card_id !== cardId) {
          throw new Error("Érvénytelen API-válasz.");
        }

        setCard(data);
      })
      .catch((error) => {
        if (controller.signal.aborted) return;

        setCard(null);

        if (error.response?.status === 404) {
          setError("A keresett pakli nem található.");
        } else {
          setError(
            "A pakli adatainak betöltése nem sikerült."
          );
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      });

    return () => controller.abort();

  }, [endpoint, cardId, attempt]);

  /* =====================================
     Módosítások mentése
     ===================================== */

  async function handleSave(payload) {

    const { card_id, ...updatedData } = payload;

    await MyAxios.get("/sanctum/csrf-cookie", {
      timeout: 15000,
    });

    await MyAxios.put(endpoint, updatedData, {
      adminRequest: true,
      timeout: 15000,
    });

    navigate("/admin/cards", {
      replace: true,
      state: {
        updatedCard: cardId,
      },
    });
  }

  /* =====================================
     Megjelenítés
     ===================================== */
/* =====================================
   Sikeres fényképfeltöltés
   ===================================== */

function handleImageUploaded(data) {
  setCard((previous) => {
    if (!previous) return previous;

    const images = previous.images ?? [];

    return {
      ...previous,

      cover_image: data.cover_image,

      images: [
        ...images.filter(
          (image) => image.id !== data.image.id
        ),
        data.image,
      ],
    };
  });
}

/* =====================================
   Sikeres fényképtörlés
   ===================================== */

function handleImageRemoved(data) {
  setCard((previous) => {
    if (!previous) return previous;

    return {
      ...previous,
      cover_image: data.cover_image,
      images: data.images,
    };
  });
}
  return (
    <section className="admin-edit-card-page">

      <header className="admin-page-header">

        <p className="admin-page-eyebrow">
          Gyűjteménykezelés
        </p>

        <h1>Pakli szerkesztése</h1>

        <p>
          {card
            ? `${card.card_id} – ${card.name}`
            : "A kiválasztott pakli adatainak módosítása."}
        </p>

      </header>

      {loading ? (

        <div className="admin-cards-status" role="status">

          <div className="spinner-border" />

          <p>Pakli adatainak betöltése...</p>

        </div>

      ) : error ? (

        <div className="admin-cards-status" role="alert">

          <p>{error}</p>

          <button
            type="button"
            className="btn btn-collection me-2"
            onClick={() =>
              setAttempt((previous) => previous + 1)
            }
          >
            Újrapróbálkozás
          </button>

          <button
            type="button"
            className="admin-form-cancel"
            onClick={() => navigate("/admin/cards")}
          >
            Vissza a listára
          </button>

        </div>

    
) : card ? (

  <AdminCardForm
    initialValues={card}
    lockCardId={true}
    onSave={handleSave}
    onCancel={() => navigate("/admin/cards")}
    submitLabel="Módosítások mentése"
  >

    <AdminCardImages
      card={card}
      onUploaded={handleImageUploaded}
      onRemoved={handleImageRemoved}
      onCoverChanged={handleImageRemoved}
    />

  </AdminCardForm>

) : null}


    </section>
  );
}

export default AdminEditCardPage;
