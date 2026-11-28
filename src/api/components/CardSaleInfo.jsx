
import React from "react";
import { Link } from "react-router-dom";
import { formatSalePrice } from "../utils/formatSalePrice";
import "./CardSaleInfo.css";

const CONTACT_EMAIL = (
  import.meta.env.VITE_CONTACT_EMAIL || ""
).trim();

function CardSaleInfo({ card }) {

  if (card?.is_for_sale !== true) {
    return null;
  }

  const formattedPrice = formatSalePrice(
    card.price,
    card.currency
  );

  /* E-mail előkészítése */

  const subject = encodeURIComponent(
    `Érdeklődés – ${card.name} (${card.card_id})`
  );

  const body = encodeURIComponent(
    `Üdvözlöm!\n\n` +
    `Érdeklődni szeretnék az alábbi eladó kártyapakli iránt:\n\n` +
    `Megnevezés: ${card.name}\n` +
    `Gyűjteményi azonosító: ${card.card_id}\n` +
    `Ár: ${formattedPrice}\n\n` +
    `Üdvözlettel:\n`
  );

  const mailto = `mailto:${CONTACT_EMAIL}?subject=${subject}&body=${body}`;

  return (
    <section
      className="card-sale-info"
      aria-labelledby="card-sale-title"
    >

      <div className="card-sale-header">
        <span className="card-sale-status">
          Eladó
        </span>
      </div>

      <div className="card-sale-price-container">

        <h2
          id="card-sale-title"
          className="card-sale-price-label"
        >
          Eladási ár
        </h2>

        <p className="card-sale-price">
          {formattedPrice}
        </p>

      </div>

      <p className="card-sale-description">
        A vásárlás részletei e-mailben egyeztethetők.
      </p>

      {CONTACT_EMAIL ? (
        <a
          href={mailto}
          className="btn btn-collection card-sale-contact"
        >
          <span aria-hidden="true">✉</span>
          Érdeklődés e-mailben
        </a>
      ) : (
        <Link
          to="/contact"
          className="btn btn-collection card-sale-contact"
        >
          Kapcsolatfelvétel
        </Link>
      )}

    </section>
  );
}

export default CardSaleInfo;
