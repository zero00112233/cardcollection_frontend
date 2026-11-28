
import React, { useContext } from "react";
import { Link } from "react-router-dom";

import { ApiContext } from "../api/Context/apiContext";

import Card from "../api/components/Card";

import {
  formatSalePrice,
} from "../api/utils/formatSalePrice";

import "./ForSalePage.css";

function ForSalePage() {

  const {
    forSaleCards,
    forSaleLoading,
    forSaleError,
    refreshForSaleCards,
  } = useContext(ApiContext);

  return (
    <main className="for-sale-page">

      <div className="for-sale-container">

        {/* =================================
            Oldal fejléce
            ================================= */}

        <header className="for-sale-header">

          <p className="for-sale-eyebrow">
            A magángyűjteményből
          </p>

          <h1 className="for-sale-title">
            Eladó kártyapaklik
          </h1>

          <div
            className="for-sale-ornament"
            aria-hidden="true"
          >
            <span />
            <span>♦</span>
            <span />
          </div>

          <p className="for-sale-description">
            A gyűjtemény jelenleg megvásárolható
            darabjai. Minden pakli részletes adatai
            megtalálhatók a saját adatlapján.
          </p>

        </header>

        {/* =================================
            Betöltési állapot
            ================================= */}

        {forSaleLoading ? (

          <div
            className="for-sale-status"
            role="status"
          >

            <div
              className="spinner-border"
              aria-hidden="true"
            />

            <h2>Eladó paklik betöltése</h2>

            <p>
              A kártyapaklik lekérése
              folyamatban van.
            </p>

          </div>

        /* =================================
           Hibaállapot
           ================================= */

        ) : forSaleError ? (

          <div className="for-sale-status">

            <span
              className="for-sale-status-symbol"
              aria-hidden="true"
            >
              ♠
            </span>

            <h2>
              Az eladó paklik nem érhetők el
            </h2>

            <p role="alert">
              {forSaleError}
            </p>

            <button
              type="button"
              className="btn btn-collection"
              onClick={refreshForSaleCards}
            >
              Újrapróbálkozás
            </button>

          </div>

        /* =================================
           Nincs eladó pakli
           ================================= */

        ) : forSaleCards.length === 0 ? (

          <div className="for-sale-status">

            <span
              className="for-sale-status-symbol"
              aria-hidden="true"
            >
              ♠
            </span>

            <h2>
              Jelenleg nincs eladó kártyapakli
            </h2>

            <p>
              A gyűjtemény többi darabja
              továbbra is megtekinthető
              a katalógusban.
            </p>

            <Link
              to="/collection"
              className="btn btn-collection"
            >
              A gyűjtemény megtekintése
            </Link>

          </div>

        /* =================================
           Eladó paklik listája
           ================================= */

        ) : (

          <section aria-label="Eladó kártyapaklik">

            <div className="for-sale-toolbar">

              <p className="for-sale-count">
                <strong>
                  {forSaleCards.length}
                </strong>
                {" "}eladó kártyapakli
              </p>

            </div>

            <div className="for-sale-grid">

              {forSaleCards.map((card) => (

                <article
                  className="for-sale-item"
                  key={card.card_id}
                >

                  {/* Meglévő katalóguskártya */}

                  <Card card={card} />

                  {/* Eladási ár */}

                  <div className="for-sale-price-box">

                    <span className="for-sale-price-label">
                      Eladási ár
                    </span>

                    <p className="for-sale-price">
                      {formatSalePrice(
                        card.price,
                        card.currency
                      )}
                    </p>

                  </div>

                </article>

              ))}

            </div>

          </section>

        )}

      </div>

    </main>
  );
}

export default ForSalePage;
