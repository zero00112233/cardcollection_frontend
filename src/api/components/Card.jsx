
import BootstrapCard from "react-bootstrap/Card";
import { Link } from "react-router-dom";
import "./Card.css";

const API_URL = (
  import.meta.env.VITE_API_URL ||
  "http://127.0.0.1:8000"
).replace(/\/+$/, "");

const FALLBACK_IMAGE = `${API_URL}/img/card.jpg`;

function Card({ card }) {

  const imageUrl = card.cover_image
    ? `${API_URL}/img/${encodeURIComponent(card.cover_image)}`
    : FALLBACK_IMAGE;

  const handleImageError = (event) => {
    const image = event.currentTarget;

    if (image.dataset.fallbackUsed === "true") {
      image.hidden = true;
      return;
    }

    image.dataset.fallbackUsed = "true";
    image.src = FALLBACK_IMAGE;
  };

  return (
    <BootstrapCard
      as={Link}
      to={`/collection/${encodeURIComponent(card.card_id)}`}
      className="catalog-card"
    >
{/* Eladási jelzés */}

{card.is_for_sale === true && (
  <span className="catalog-sale-badge">
    Eladó
  </span>
)}
      {/* =====================================
          Kártyapakli képe
          ===================================== */}

      <div className="catalog-card-image-wrapper">

        <div
          className="catalog-card-placeholder"
          aria-hidden="true"
        >
          ♠
        </div>

        <BootstrapCard.Img
          key={imageUrl}
          variant="top"
          src={imageUrl}
          alt={card.name || "Kártyapakli"}
          className="catalog-card-image"
          loading="lazy"
          onError={handleImageError}
        />

      </div>

      {/* =====================================
          Kártyapakli adatai
          ===================================== */}

      <BootstrapCard.Body className="catalog-card-body">

        {/* Ország és évszám */}

        <div className="catalog-card-meta">

          <span>
            {card.country || "Ismeretlen ország"}
          </span>

          <span aria-hidden="true">·</span>

          <span>
            {Number(card.year) > 0
              ? card.year
              : "Ismeretlen év"}
          </span>

        </div>

        {/* Pakli neve */}

        <BootstrapCard.Title
          as="h2"
          className="catalog-card-title"
        >
          {card.name || "Névtelen pakli"}
        </BootstrapCard.Title>

        {/* Gyártó és színrendszer */}

        <BootstrapCard.Text
          as="div"
          className="catalog-card-information"
        >

          <p className="catalog-card-manufacturer">
            {card.manufacturer_short ||
              card.manufacturer ||
              "Ismeretlen gyártó"}
          </p>

          {card.suit && (
            <p className="catalog-card-suit">
              {card.suit}
            </p>
          )}

        </BootstrapCard.Text>

        {/* Részletes adatlap */}

        <div className="catalog-card-details">

          <span>Részletek megtekintése</span>

          <span
            className="catalog-card-arrow"
            aria-hidden="true"
          >
            →
          </span>

        </div>

      </BootstrapCard.Body>

    </BootstrapCard>
  );
}

export default Card;
