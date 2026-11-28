
import { useState } from "react";
import { Link, NavLink } from "react-router-dom";
import { Navbar, Nav, Container } from "react-bootstrap";

import "./SiteNavbar.css";

export default function SiteNavbar({ hasCardsForSale = false }) {
  const [expanded, setExpanded] = useState(false);

  const closeMenu = () => setExpanded(false);

  return (
    <header className="site-header">

      {/* Logó és weboldal neve */}
      <div className="site-brand">
        <Link
          to="/"
          className="brand-link"
          onClick={closeMenu}
        >
          <div className="brand-symbols" aria-hidden="true">
            <span>♠</span>
            <span>♥</span>
            <span>♣</span>
            <span>♦</span>
          </div>

          <div className="brand-title">
            Kártyagyűjtemény
          </div>

          <div className="brand-subtitle">
            Private Playing Card Collection
          </div>
        </Link>
      </div>

      {/* Navigáció */}
      <Navbar
        expand="md"
        expanded={expanded}
        onToggle={setExpanded}
        className="site-navbar"
      >
        <Container>
          <Navbar.Toggle
            aria-controls="main-navigation"
            aria-label="Menü megnyitása"
          />

          <Navbar.Collapse id="main-navigation">
            <Nav className="mx-auto">

              <NavLink
                to="/"
                end
                className="nav-link"
                onClick={closeMenu}
              >
                Főoldal
              </NavLink>

              <NavLink
                to="/collection"
                className="nav-link"
                onClick={closeMenu}
              >
                Gyűjtemény
              </NavLink>

              {hasCardsForSale && (
                <NavLink
                  to="/for-sale"
                  className="nav-link"
                  onClick={closeMenu}
                >
                  Eladó paklik
                </NavLink>
              )}

              <NavLink
                to="/contact"
                className="nav-link"
                onClick={closeMenu}
              >
                Kapcsolat
              </NavLink>

            </Nav>
          </Navbar.Collapse>
        </Container>
      </Navbar>
    </header>
  );
}
