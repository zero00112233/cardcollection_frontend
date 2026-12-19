import React, { useLayoutEffect, useRef } from "react";
import { Link, useLocation } from "react-router-dom";
import "./SiteFooter.css";

function SiteFooter({ hasCardsForSale = false }) {

  const location = useLocation();
  const scrollAfterNavigation = useRef(false);

  const currentYear = new Date().getFullYear();

  // A láblécből indított navigáció után, az új oldal
  // kirajzolása előtt állítjuk vissza a görgetési pozíciót.
  useLayoutEffect(() => {
    if (!scrollAfterNavigation.current) return;

    scrollAfterNavigation.current = false;

    window.scrollTo({
      top: 0,
      left: 0,
      behavior: "instant",
    });
  }, [location.key]);

  const scrollToTop = () => {
    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    window.scrollTo({
      top: 0,
      behavior: reducedMotion ? "instant" : "smooth",
    });
  };

  // A link kattintása csak kijelöli a következő navigációt.
  const scrollOnNavigation = (event) => {
    if (
      event.defaultPrevented ||
      event.button !== 0 ||
      event.ctrlKey ||
      event.metaKey ||
      event.shiftKey ||
      event.altKey
    ) {
      return;
    }

    const target = new URL(event.currentTarget.href, window.location.href);

    // Ha ugyanarra az oldalra kattintunk, nem kell megvárni
    // egy új útvonalat: rögtön visszagörgethetünk.
    if (
      target.pathname === window.location.pathname &&
      target.search === window.location.search &&
      target.hash === window.location.hash
    ) {
      scrollAfterNavigation.current = false;
      window.scrollTo({
        top: 0,
        left: 0,
        behavior: "instant",
      });
      return;
    }

    scrollAfterNavigation.current = true;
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
              onClick={scrollOnNavigation}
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
                <Link to="/" onClick={scrollOnNavigation}>
                  Főoldal
                </Link>
              </li>

              <li>
                <Link to="/collection" onClick={scrollOnNavigation}>
                  Gyűjtemény
                </Link>
              </li>

              {hasCardsForSale && (
                <li>
                  <Link to="/for-sale" onClick={scrollOnNavigation}>
                    Eladó paklik
                  </Link>
                </li>
              )}

              <li>
                <Link to="/contact" onClick={scrollOnNavigation}>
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
              onClick={scrollOnNavigation}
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
