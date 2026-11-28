
import React from "react";
import { Link } from "react-router-dom";
import "./SiteFooter.css";

function SiteFooter({ hasCardsForSale = false }) {

  const currentYear = new Date().getFullYear();

  const scrollToTop = () => {
    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    window.scrollTo({
      top: 0,
      behavior: reducedMotion ? "instant" : "smooth",
    });
  };

  return (
    <footer className="site-footer">

      <div className="site-footer-container">

        <div className="site-footer-grid">

          {/* =====================================
              A gyűjtemény bemutatása
              ===================================== */}

          <div className="footer-brand">

            <Link
              to="/"
              className="footer-brand-link"
            >

              <div
                className="footer-brand-symbols"
                aria-hidden="true"
              >
                <span>♠</span>
                <span>♥</span>
                <span>♣</span>
                <span>♦</span>
              </div>

              <div className="footer-brand-title">
                Kártyagyűjtemény
              </div>

              <div className="footer-brand-subtitle">
                Private Playing Card Collection
              </div>

            </Link>

            <p className="footer-description">
              Különböző korok, országok és kultúrák
              játékkártyái egy magángyűjteményben.
            </p>

          </div>

          {/* =====================================
              Navigáció
              ===================================== */}

          <nav
            className="footer-navigation"
            aria-label="Lábléc navigáció"
          >

            <h2 className="footer-heading">
              Navigáció
            </h2>

            <ul className="footer-links">

              <li>
                <Link to="/">
                  Főoldal
                </Link>
              </li>

              <li>
                <Link to="/collection">
                  Gyűjtemény
                </Link>
              </li>

              {hasCardsForSale && (
                <li>
                  <Link to="/for-sale">
                    Eladó paklik
                  </Link>
                </li>
              )}

              <li>
                <Link to="/contact">
                  Kapcsolat
                </Link>
              </li>

            </ul>

          </nav>

          {/* =====================================
              Kapcsolat
              ===================================== */}

          <div className="footer-contact">

            <h2 className="footer-heading">
              Kapcsolat
            </h2>

            <p className="footer-description">
              Szívesen fogadom más gyűjtők és
              a játékkártyák iránt érdeklődők
              megkereséseit.
            </p>

            <Link
              to="/contact"
              className="footer-contact-link"
            >
              <span aria-hidden="true">✉</span>
              Kapcsolatfelvétel
              <span aria-hidden="true">→</span>
            </Link>

          </div>

        </div>

        {/* =====================================
            Lábléc alsó része
            ===================================== */}

        <div className="footer-bottom">

          <p className="footer-copyright">
            © {currentYear} Kártyagyűjtemény.
            Minden jog fenntartva.
          </p>

          <button
            type="button"
            className="footer-back-to-top"
            onClick={scrollToTop}
          >
            Vissza az oldal tetejére
            <span aria-hidden="true">↑</span>
          </button>

        </div>

      </div>

    </footer>
  );
}

export default SiteFooter;
