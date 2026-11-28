
import React from "react";
import "./ContactPage.css";

const CONTACT_EMAIL = (
  import.meta.env.VITE_CONTACT_EMAIL || ""
).trim();

const CONTACT_POSTAL_ADDRESS = (
  import.meta.env.VITE_CONTACT_POSTAL_ADDRESS || ""
).trim();

const CONTACT_LANGUAGES = (
  import.meta.env.VITE_CONTACT_LANGUAGES || ""
).trim();

/* Kapcsolatfelvételi témák */

const contactTopics = [
  {
    symbol: "♠",
    title: "Gyűjtői kapcsolatok",
    description:
      "Örömmel fogadom más kártyagyűjtők megkereséseit, a gyűjtéssel kapcsolatos tapasztalatokat és a történeti információkat.",
  },
  {
    symbol: "♦",
    title: "Kártyacsere",
    description:
      "Lehetőség van kártyapaklik cseréjére, előzetes személyes egyeztetés alapján.",
  },
  {
    symbol: "♣",
    title: "Vásárlási érdeklődés",
    description:
      "Az eladásra kínált kártyapaklikkal kapcsolatos kérdések és a vásárlás részletei e-mailben egyeztethetők.",
  },
];

function ContactPage() {

  const subject = encodeURIComponent(
    "Kapcsolatfelvétel – Kártyagyűjtemény"
  );

  const mailto =
    `mailto:${CONTACT_EMAIL}?subject=${subject}`;

  return (
    <main className="contact-page">

      <div className="contact-container">

        {/* Oldal fejléce */}

        <header className="contact-header">

          <p className="contact-eyebrow">
            Gyűjtők között
          </p>

          <h1 className="contact-title">
            Kapcsolat
          </h1>

          <div
            className="contact-ornament"
            aria-hidden="true"
          >
            <span />
            <span>♦</span>
            <span />
          </div>

          <p className="contact-introduction">
            Örömmel fogadom más kártyagyűjtők
            és a játékkártyák története iránt
            érdeklődők megkereséseit.
          </p>

        </header>

        {/* Fő tartalom */}

        <div className="contact-layout">

          {/* Elérhetőségek */}

          <section
            className="contact-details"
            aria-labelledby="contact-details-title"
          >

            <h2
              id="contact-details-title"
              className="contact-section-title"
            >
              Elérhetőségek
            </h2>

            {/* E-mail */}

            <div className="contact-detail-item">

              <span
                className="contact-detail-icon"
                aria-hidden="true"
              >
                ✉
              </span>

              <div className="contact-detail-content">

                <h3>E-mail</h3>

                {CONTACT_EMAIL ? (
                  <a
                    className="contact-email"
                    href={mailto}
                  >
                    {CONTACT_EMAIL}
                  </a>
                ) : (
                  <p className="contact-unavailable">
                    Az e-mailes elérhetőség
                    feltöltés alatt áll.
                  </p>
                )}

              </div>

            </div>

            {/* Opcionális levelezési cím */}

            {CONTACT_POSTAL_ADDRESS && (

              <div className="contact-detail-item">

                <span
                  className="contact-detail-icon"
                  aria-hidden="true"
                >
                  ⌂
                </span>

                <div className="contact-detail-content">

                  <h3>Levelezési cím</h3>

                  <address>
                    {CONTACT_POSTAL_ADDRESS}
                  </address>

                </div>

              </div>

            )}

            {/* Kapcsolattartási nyelvek */}

            {CONTACT_LANGUAGES && (

              <div className="contact-detail-item">

                <span
                  className="contact-detail-icon"
                  aria-hidden="true"
                >
                  Aa
                </span>

                <div className="contact-detail-content">

                  <h3>Kapcsolattartási nyelvek</h3>

                  <p>{CONTACT_LANGUAGES}</p>

                </div>

              </div>

            )}

            {/* E-mailes kapcsolatfelvétel */}

            {CONTACT_EMAIL && (

              <a
                href={mailto}
                className="btn btn-collection contact-button"
              >
                <span aria-hidden="true">✉</span>
                E-mail írása
              </a>

            )}

          </section>

          {/* Kapcsolatfelvételi témák */}

          <section
            className="contact-topics"
            aria-labelledby="contact-topics-title"
          >

            <h2
              id="contact-topics-title"
              className="contact-section-title"
            >
              Miben kereshetsz?
            </h2>

            {contactTopics.map((topic) => (

              <div
                className="contact-topic"
                key={topic.title}
              >

                <span
                  className="contact-topic-symbol"
                  aria-hidden="true"
                >
                  {topic.symbol}
                </span>

                <div className="contact-topic-content">

                  <h3>{topic.title}</h3>

                  <p>{topic.description}</p>

                </div>

              </div>

            ))}

          </section>

        </div>

        {/* Záró gondolat */}

        <section
          className="contact-closing"
          aria-label="Záró gondolat"
        >

          <div
            className="contact-closing-symbols"
            aria-hidden="true"
          >
            <span>♠</span>
            <span>♥</span>
            <span>♣</span>
            <span>♦</span>
          </div>

          <p>
            A játékkártyák iránti közös szenvedély
            összeköt bennünket.
          </p>

        </section>

      </div>

    </main>
  );
}

export default ContactPage;
